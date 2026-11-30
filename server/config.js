/* Settings read from the .env file (see .env.example) */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const int = (v, d) => (Number.isFinite(Number(v)) && v !== undefined && v !== "" ? Number(v) : d);

const ON_VERCEL = Boolean(process.env.VERCEL);                       // true when the app runs on Vercel (serverless, HTTPS)
const flag = (v) => String(v || "").toLowerCase() === "true";

module.exports = {
  ON_VERCEL,
  PORT: int(process.env.PORT, 3000),
  HOST: process.env.HOST || "0.0.0.0",                         // 0.0.0.0 = other devices (phones) on the same Wi-Fi can connect
  DB: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: int(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    name: /^[A-Za-z0-9_]+$/.test(process.env.DB_NAME || "") ? process.env.DB_NAME : "drivesmart_ph",
    ssl: flag(process.env.DB_SSL)                              // cloud databases (TiDB Cloud, Aiven, ...) need an encrypted connection
  },
  QUESTION_SECONDS: Math.min(120, Math.max(5, int(process.env.QUESTION_SECONDS, 20))),   // timer per question
  ROUND_SIZE: 10,
  SESSION_DAYS: 7,
  COOKIE_SECURE: ON_VERCEL || flag(process.env.COOKIE_SECURE),                         // always on Vercel (HTTPS)
  TRUST_PROXY: ON_VERCEL || flag(process.env.TRUST_PROXY)
};
