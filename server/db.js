/* MySQL / MariaDB connection, automatic table creation, and question seeding */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const mysql = require("mysql2/promise");
const { DB, ON_VERCEL } = require("./config");
const sslOptions = () => (DB.ssl ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined);

let pool = null;
const getPool = () => pool;

function statements(sqlText) {
  return sqlText
    .split("\n").filter((l) => !l.trim().startsWith("--")).join("\n")
    .split(/;\s*(?:\n|$)/).map((s) => s.trim()).filter(Boolean)
    .filter((s) => !/^(CREATE DATABASE|USE)\b/i.test(s));
}

async function init() {
  // 1) make sure the database exists
  let admin;
  try {
    admin = await mysql.createConnection({ host: DB.host, port: DB.port, user: DB.user, password: DB.password, ssl: sslOptions(), connectTimeout: 15000 });
  } catch (e) {
    const err = new Error("Cannot connect to MySQL at " + DB.host + ":" + DB.port + " (" + (e.code || e.message) + ")");
    err.friendly = true;
    throw err;
  }
  // Some cloud databases do not let the user create databases. That is fine when the database already exists.
  try { await admin.query("CREATE DATABASE IF NOT EXISTS `" + DB.name + "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"); } catch (e) { /* the pool below tells us if it is really missing */ }
  await admin.end();

  // 2) pool + tables
  pool = mysql.createPool({
    host: DB.host, port: DB.port, user: DB.user, password: DB.password, database: DB.name,
    waitForConnections: true, connectionLimit: ON_VERCEL ? 4 : 10, charset: "utf8mb4", ssl: sslOptions(), connectTimeout: 15000
  });
  const schema = fs.readFileSync(path.join(__dirname, "..", "database", "schema.sql"), "utf8");
  for (const stmt of statements(schema)) await pool.query(stmt);

  // older databases (before Forgot Password existed) get the new columns
  await ensureColumn("users", "security_question", "VARCHAR(120) NULL DEFAULT NULL");
  await ensureColumn("users", "security_answer_hash", "VARCHAR(255) NULL DEFAULT NULL");

  // one-time: old saved AI explanations may contain Taglish, so remove them. They are asked again in English.
  await pool.query("CREATE TABLE IF NOT EXISTS app_meta (k VARCHAR(60) NOT NULL PRIMARY KEY, v VARCHAR(255) NOT NULL DEFAULT '') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const [[flag]] = await pool.query("SELECT COUNT(*) AS n FROM app_meta WHERE k = 'explain_english_v1'");
  if (!flag.n) {
    await pool.query("DELETE FROM ai_explanations");
    await pool.query("INSERT INTO app_meta (k, v) VALUES ('explain_english_v1', 'done')");
  }

  // expired sessions and old lock records are cleaned each time the app starts
  await pool.query("DELETE FROM sessions WHERE expires_at < NOW()").catch(() => {});
  await pool.query("DELETE FROM login_locks WHERE until_at < ? AND updated_at < (NOW() - INTERVAL 1 DAY)", [Date.now()]).catch(() => {});

  // 3) questions: add any question from questions.json that is not in the table yet
  const list = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "database", "questions.json"), "utf8"));
  const rows = list.map((q) => [
    crypto.createHash("sha1").update(q.module + "|" + q.question).digest("hex"),
    q.module, q.category, q.question, JSON.stringify(q.options), q.answer
  ]);
  const [res] = await pool.query("INSERT IGNORE INTO questions (q_key, module, category, question_text, options, answer) VALUES ?", [rows]);
  const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM questions WHERE is_active = 1");
  return { added: res.affectedRows, total: n };
}

async function ensureColumn(table, column, ddl) {
  const [rows] = await pool.query("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?", [DB.name, table, column]);
  if (!rows.length) await pool.query("ALTER TABLE `" + table + "` ADD COLUMN `" + column + "` " + ddl);
}

// Remove expired sessions from time to time
function startCleanup() {
  if (ON_VERCEL) return;                                   // serverless has no long-running timer; init() cleans up instead
  setInterval(() => { pool.query("DELETE FROM sessions WHERE expires_at < NOW()").catch(() => {}); }, 60 * 60 * 1000).unref();
}

module.exports = { init, getPool, startCleanup };
