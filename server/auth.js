/* Accounts: sign-up, login, logout, sessions, password hashing, and input checks */
const crypto = require("crypto");
const { getPool } = require("./db");
const { SESSION_DAYS, COOKIE_SECURE } = require("./config");

const COOKIE = "ds_session";
const USERNAME_RE = /^[A-Za-z0-9_]{3,24}$/;
const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ .'-]{1,29}$/;
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

/* ---------- validation ---------- */
const cleanName = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
function validateName(label, v) {
  if (!NAME_RE.test(v)) return label + " must be 2 to 30 characters: letters, spaces, hyphen, period, or apostrophe only.";
  return null;
}
function validatePassword(p) {
  if (typeof p !== "string" || p.length < 8) return "Password must be at least 8 characters.";
  if (p.length > 72) return "Password must be at most 72 characters.";
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return "Password must contain at least one letter and one number.";
  return null;
}

const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What was the name of your elementary school?",
  "In what town or city were you born?",
  "What is your favorite food?",
  "What was your childhood nickname?",
  "What is the last name of your favorite teacher?",
  "What is the name of your best friend in grade school?"
];
const normalizeAnswer = (s) => String(s == null ? "" : s).toLowerCase().replace(/\s+/g, " ").trim();
function validateSecurity(question, answer) {
  const errors = {};
  if (!SECURITY_QUESTIONS.includes(question)) errors.securityQuestion = "Please choose a security question.";
  const n = normalizeAnswer(answer);
  if (n.length < 2 || n.length > 60) errors.securityAnswer = "Your answer must be 2 to 60 characters.";
  return errors;
}

/* ---------- password hashing (scrypt, built into Node.js: no extra package) ---------- */
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return "scrypt$16384$8$1$" + salt.toString("base64") + "$" + hash.toString("base64");
}
function verifyPassword(password, stored) {
  try {
    const [alg, N, r, p, salt, hash] = String(stored).split("$");
    if (alg !== "scrypt") return false;
    const expected = Buffer.from(hash, "base64");
    const actual = crypto.scryptSync(password, Buffer.from(salt, "base64"), expected.length, { N: +N, r: +r, p: +p });
    return crypto.timingSafeEqual(actual, expected);
  } catch (e) { return false; }
}
const DUMMY_HASH = hashPassword("not-a-real-password-1");     // used so unknown usernames take the same time as wrong passwords

/* ---------- cookies + sessions ---------- */
function parseCookies(header) {
  const out = {};
  String(header || "").split(";").forEach((part) => {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}
const isHttps = (req) => COOKIE_SECURE || req.secure || String(req.headers["x-forwarded-proto"] || "").split(",")[0] === "https";
function setCookie(req, res, value, maxAgeSeconds) {
  res.setHeader("Set-Cookie", COOKIE + "=" + value + "; HttpOnly; SameSite=Lax; Path=/; Max-Age=" + maxAgeSeconds + (isHttps(req) ? "; Secure" : ""));
}

async function createSession(req, res, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  await getPool().query(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))",
    [sha256(token), userId, SESSION_DAYS]
  );
  setCookie(req, res, token, SESSION_DAYS * 86400);
}

async function destroySession(req, res) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) await getPool().query("DELETE FROM sessions WHERE token_hash = ?", [sha256(token)]);
  setCookie(req, res, "", 0);
}

/* Middleware: attaches req.user when the cookie holds a valid session */
async function loadUser(req, res, next) {
  try {
    const token = parseCookies(req.headers.cookie)[COOKIE];
    if (token) {
      const [rows] = await getPool().query(
        "SELECT u.id, u.username, u.first_name, u.last_name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > NOW()",
        [sha256(token)]
      );
      if (rows.length) req.user = { id: rows[0].id, username: rows[0].username, firstName: rows[0].first_name, lastName: rows[0].last_name };
    }
    next();
  } catch (e) { next(e); }
}
const requireAuth = (req, res, next) => (req.user ? next() : res.status(401).json({ error: "Please log in." }));
const publicUser = (u) => ({ id: u.id, username: u.username, firstName: u.firstName, lastName: u.lastName });

/* ---------- small in-memory rate limits ---------- */
const buckets = new Map();
function limiter(name, max, windowMs, keyFn) {
  return (req, res, next) => {
    const key = name + "|" + keyFn(req);
    const now = Date.now();
    const list = (buckets.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) return res.status(429).json({ error: "Too many requests. Please wait a moment and try again." });
    list.push(now); buckets.set(key, list); next();
  };
}
setInterval(() => { const now = Date.now(); buckets.forEach((v, k) => { if (!v.some((t) => now - t < 3600000)) buckets.delete(k); }); }, 600000).unref();

// Wrong-attempt locks: too many failures for the same username + device => wait a while.
// The counters live in the database, so the lock still works when the app runs on several servers (Vercel).
function makeLock(kind, after, lockMs) {
  const key = (req, username) => (kind + "|" + req.ip + "|" + String(username).toLowerCase()).slice(0, 160);
  const read = async (req, username) => { const [r] = await getPool().query("SELECT n, until_at FROM login_locks WHERE k = ?", [key(req, username)]); return r[0] || { n: 0, until_at: 0 }; };
  return {
    async secondsLeft(req, username) { const f = await read(req, username); const left = Number(f.until_at) - Date.now(); return left > 0 ? Math.ceil(left / 1000) : 0; },
    async minutesLeft(req, username) { const s = await this.secondsLeft(req, username); return s ? Math.ceil(s / 60) : 0; },
    async fail(req, username) {
      const f = await read(req, username);
      let n = Number(f.n) + 1, until = Number(f.until_at) > Date.now() ? Number(f.until_at) : 0;
      if (n >= after) { until = Date.now() + lockMs; n = 0; }
      await getPool().query("INSERT INTO login_locks (k, n, until_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE n = VALUES(n), until_at = VALUES(until_at)", [key(req, username), n, until]);
    },
    async clear(req, username) { await getPool().query("DELETE FROM login_locks WHERE k = ?", [key(req, username)]); }
  };
}
const loginLock = makeLock("login", 5, 5 * 60 * 1000);          // 5 wrong passwords => 5 minutes
const resetLock = makeLock("reset", 5, 15 * 60 * 1000);         // 5 wrong security answers => 15 minutes
const lockedSecs = (req, u) => loginLock.secondsLeft(req, u);
const lockMessage = (secs) => { const m = Math.floor(secs / 60), r = secs % 60; return "Too many wrong attempts. Please try again in " + m + ":" + String(r).padStart(2, "0") + "."; };
const recordFail = (req, u) => loginLock.fail(req, u), clearFails = (req, u) => loginLock.clear(req, u);

/* ---------- routes ---------- */
function mount(app) {
  const pool = () => getPool();
  const ipKey = (req) => req.ip;

  app.get("/api/auth/me", (req, res) => res.json({ user: req.user ? publicUser(req.user) : null }));

  app.post("/api/auth/signup", limiter("signup", 30, 3600000, ipKey), async (req, res, next) => {
    try {
      const b = req.body || {};
      const firstName = cleanName(b.firstName), lastName = cleanName(b.lastName), username = String(b.username || "").trim();
      const errors = {};
      const e1 = validateName("First name", firstName); if (e1) errors.firstName = e1;
      const e2 = validateName("Last name", lastName); if (e2) errors.lastName = e2;
      if (!USERNAME_RE.test(username)) errors.username = "Username must be 3 to 24 characters: letters, numbers, and underscore only.";
      const e3 = validatePassword(b.password); if (e3) errors.password = e3;
      if (b.password !== b.confirmPassword) errors.confirmPassword = "Passwords do not match.";
      Object.assign(errors, validateSecurity(b.securityQuestion, b.securityAnswer));
      if (b.agree !== true) errors.agree = "Please agree to the Terms of Service and Privacy Policy.";
      if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", errors });
      try {
        const [r] = await pool().query(
          "INSERT INTO users (username, first_name, last_name, password_hash, security_question, security_answer_hash) VALUES (?, ?, ?, ?, ?, ?)",
          [username, firstName, lastName, hashPassword(b.password), b.securityQuestion, hashPassword(normalizeAnswer(b.securityAnswer))]
        );
        await pool().query("UPDATE users SET last_login_at = NOW() WHERE id = ?", [r.insertId]);
        await createSession(req, res, r.insertId);
        res.status(201).json({ user: { id: r.insertId, username, firstName, lastName } });
      } catch (e) {
        if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "That username is already taken.", errors: { username: "That username is already taken." } });
        throw e;
      }
    } catch (e) { next(e); }
  });

  app.post("/api/auth/login", limiter("login", 30, 600000, ipKey), async (req, res, next) => {
    try {
      const username = String((req.body && req.body.username) || "").trim().slice(0, 24);
      const password = String((req.body && req.body.password) || "").slice(0, 72);
      const secs = await lockedSecs(req, username);
      if (secs) return res.status(429).json({ error: lockMessage(secs), retryAfter: secs });
      const [rows] = await pool().query("SELECT id, username, first_name, last_name, password_hash FROM users WHERE username = ?", [username]);
      const row = rows[0];
      const ok = verifyPassword(password, row ? row.password_hash : DUMMY_HASH) && Boolean(row);
      if (!ok) {
        await recordFail(req, username);
        const nowLocked = await lockedSecs(req, username);      // the 5th wrong try locks right away, so the countdown can start at once
        if (nowLocked) return res.status(429).json({ error: lockMessage(nowLocked), retryAfter: nowLocked });
        return res.status(401).json({ error: "Incorrect username or password." });
      }
      await clearFails(req, username);
      await pool().query("UPDATE users SET last_login_at = NOW() WHERE id = ?", [row.id]);
      await createSession(req, res, row.id);
      res.json({ user: { id: row.id, username: row.username, firstName: row.first_name, lastName: row.last_name } });
    } catch (e) { next(e); }
  });

  app.post("/api/auth/logout", async (req, res, next) => {
    try { await destroySession(req, res); res.json({ ok: true }); } catch (e) { next(e); }
  });

  app.patch("/api/profile", requireAuth, async (req, res, next) => {
    try {
      const firstName = cleanName(req.body && req.body.firstName), lastName = cleanName(req.body && req.body.lastName);
      const errors = {};
      const e1 = validateName("First name", firstName); if (e1) errors.firstName = e1;
      const e2 = validateName("Last name", lastName); if (e2) errors.lastName = e2;
      if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", errors });
      await pool().query("UPDATE users SET first_name = ?, last_name = ? WHERE id = ?", [firstName, lastName, req.user.id]);
      res.json({ user: { id: req.user.id, username: req.user.username, firstName, lastName } });
    } catch (e) { next(e); }
  });

  /* ---------- Forgot Password (security question) ---------- */
  app.get("/api/auth/security-questions", (req, res) => res.json({ questions: SECURITY_QUESTIONS }));

  // Step 1: the user types the username and we show that account's security question
  app.post("/api/auth/forgot/question", limiter("forgotq", 20, 600000, ipKey), async (req, res, next) => {
    try {
      const username = String((req.body && req.body.username) || "").trim().slice(0, 24);
      const [rows] = await pool().query("SELECT security_question FROM users WHERE username = ?", [username]);
      if (!rows.length) return res.status(404).json({ error: "No account was found with that username." });
      if (!rows[0].security_question) return res.status(409).json({ error: "This account has no security question yet, so the password cannot be reset here. Please contact the developers." });
      res.json({ question: rows[0].security_question });
    } catch (e) { next(e); }
  });

  // Step 2: the user answers the question and chooses a new password
  app.post("/api/auth/forgot/reset", limiter("forgotr", 20, 600000, ipKey), async (req, res, next) => {
    try {
      const b = req.body || {};
      const username = String(b.username || "").trim().slice(0, 24);
      const mins = await resetLock.minutesLeft(req, username);
      if (mins) return res.status(429).json({ error: "Too many wrong answers. Please try again in " + mins + " minute" + (mins > 1 ? "s" : "") + "." });
      const [rows] = await pool().query("SELECT id, security_question, security_answer_hash FROM users WHERE username = ?", [username]);
      if (!rows.length || !rows[0].security_answer_hash) return res.status(404).json({ error: "No account was found with that username." });
      const errors = {};
      const e1 = validatePassword(b.newPassword); if (e1) errors.newPassword = e1;
      if (b.newPassword !== b.confirmPassword) errors.confirmPassword = "Passwords do not match.";
      if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", errors });
      if (!verifyPassword(normalizeAnswer(b.answer), rows[0].security_answer_hash)) {
        await resetLock.fail(req, username);
        return res.status(401).json({ error: "That answer is not correct." });
      }
      await resetLock.clear(req, username); await clearFails(req, username);
      await pool().query("UPDATE users SET password_hash = ? WHERE id = ?", [hashPassword(b.newPassword), rows[0].id]);
      await pool().query("DELETE FROM sessions WHERE user_id = ?", [rows[0].id]);       // log out every device
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  // Set or change the security question (needs the current password)
  app.get("/api/profile/security", requireAuth, async (req, res, next) => {
    try {
      const [rows] = await pool().query("SELECT security_question FROM users WHERE id = ?", [req.user.id]);
      res.json({ question: rows.length ? rows[0].security_question : null });
    } catch (e) { next(e); }
  });
  app.patch("/api/profile/security", requireAuth, limiter("secq", 10, 600000, (req) => String(req.user && req.user.id)), async (req, res, next) => {
    try {
      const b = req.body || {};
      const errors = validateSecurity(b.securityQuestion, b.securityAnswer);
      if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", errors });
      const [rows] = await pool().query("SELECT password_hash FROM users WHERE id = ?", [req.user.id]);
      if (!rows.length || !verifyPassword(String(b.currentPassword || "").slice(0, 72), rows[0].password_hash))
        return res.status(401).json({ error: "Your current password is not correct.", errors: { currentPassword: "Your current password is not correct." } });
      await pool().query("UPDATE users SET security_question = ?, security_answer_hash = ? WHERE id = ?", [b.securityQuestion, hashPassword(normalizeAnswer(b.securityAnswer)), req.user.id]);
      res.json({ question: b.securityQuestion });
    } catch (e) { next(e); }
  });

  // Clear Data: removes the user's rounds and answers (scores and AI statistics). The account stays.
  app.delete("/api/progress", requireAuth, async (req, res, next) => {
    try { await pool().query("DELETE FROM rounds WHERE user_id = ?", [req.user.id]); res.json({ ok: true }); } catch (e) { next(e); }
  });

  // Delete Account: removes the user and everything that belongs to them (foreign keys cascade)
  app.delete("/api/account", requireAuth, async (req, res, next) => {
    try {
      await pool().query("DELETE FROM users WHERE id = ?", [req.user.id]);
      setCookie(req, res, "", 0);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });
}

module.exports = { SECURITY_QUESTIONS, mount, loadUser, requireAuth, limiter, publicUser, hashPassword, verifyPassword, validatePassword, USERNAME_RE, NAME_RE };
