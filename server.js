/* DriveSmart PH - web server (Node.js + Express + MySQL)
   Serves the web app, the account system, the simulator API, and the AI features. */
const path = require("path");
const os = require("os");
const express = require("express");
const QRCode = require("qrcode");
const config = require("./server/config");
const db = require("./server/db");
const auth = require("./server/auth");
const quiz = require("./server/quiz");
const llm = require("./server/llm");

const app = express();
if (config.TRUST_PROXY) app.set("trust proxy", 1);   // when hosted behind a proxy (HTTPS), for example on Vercel
app.disable("x-powered-by");

/* basic security headers */
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  next();
});

app.use(express.json({ limit: "20kb" }));

/* API calls that change data must come from this same site */
app.use("/api", (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin) { try { if (new URL(origin).host !== req.headers.host) return res.status(403).json({ error: "Forbidden" }); } catch (e) { return res.status(403).json({ error: "Forbidden" }); } }
  next();
});
app.use("/api", (req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });

app.get("/api/health", (req, res) => res.json({ ai: llm.READY, questionSeconds: config.QUESTION_SECONDS }));

/* The database is prepared once per server instance (tables + questions). On Vercel this happens on the first request after a cold start. */
let ready = null, startInfo = null;
const ensureReady = () => {
  if (!ready) ready = db.init().then((info) => { startInfo = info; db.startCleanup(); return info; }).catch((e) => { ready = null; throw e; });
  return ready;
};
app.use("/api", async (req, res, next) => { try { await ensureReady(); next(); } catch (e) { next(e); } });
app.use("/api", auth.loadUser);

/* Addresses (and QR codes) to open the app on a phone that is on the same Wi-Fi */
function lanUrls() {
  const out = [];
  Object.entries(os.networkInterfaces()).forEach(([name, list]) => (list || []).forEach((n) => {
    if (n.family !== "IPv4" || n.internal || /^169\.254\./.test(n.address)) return;       // skip localhost and "no network" addresses
    // Computers with XAMPP, VirtualBox, WSL, or Docker have extra "virtual" adapters. A phone cannot use those addresses.
    const virtual = /virtual|vmware|vbox|vethernet|wsl|docker|hyper-v|loopback|bluetooth/i.test(name);
    const score = (/^192\.168\./.test(n.address) ? 3 : /^10\./.test(n.address) ? 2 : /^172\.(1[6-9]|2\d|3[01])\./.test(n.address) ? 1 : 0) - (virtual ? 5 : 0);
    out.push({ url: "http://" + n.address + ":" + config.PORT, name, score });
  }));
  return out.sort((a, b) => b.score - a.score);                                        // the most likely Wi-Fi address first
}
app.get("/api/server-info", auth.requireAuth, async (req, res, next) => {
  try {
    if (config.ON_VERCEL) {                                 // online: the address to share is the site itself
      const url = "https://" + req.headers.host;
      return res.json({ online: true, urls: [{ url, name: "Online", likely: true, qr: await QRCode.toString(url, { type: "svg", margin: 1, width: 180 }) }] });
    }
    const items = await Promise.all(lanUrls().map(async (u) => ({ url: u.url, name: u.name, likely: u.score > 0, qr: await QRCode.toString(u.url, { type: "svg", margin: 1, width: 180 }) })));
    res.json({ urls: items });
  } catch (e) { next(e); }
});

auth.mount(app);
quiz.mount(app);

app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

/* the web app files */
app.use(express.static(path.join(__dirname, "public"), {
  setHeaders: (res, file) => { if (/sw\.js$/.test(file)) res.setHeader("Cache-Control", "no-cache"); }
}));

/* errors */
app.use((err, req, res, next) => {          // eslint-disable-line no-unused-vars
  if (err && err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid request." });
  if (err && err.friendly) { console.error("Database not ready:", err.message); return res.status(503).json({ error: "The database is not reachable right now. Please try again in a moment." }); }
  console.error("Server error:", err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

/* Local use: npm start. On Vercel the app is exported below and Vercel runs it, so nothing listens here. */
async function startLocal() {
  try {
    const info = await ensureReady();
    app.listen(config.PORT, config.HOST, () => {
      console.log("DriveSmart PH is running");
      console.log("  Computer : http://localhost:" + config.PORT);
      const urls = lanUrls();
      urls.forEach((u, i) => console.log("  Phone    : " + u.url + "   (" + u.name + (i === 0 && u.score > 0 ? " - try this one first" : "") + ")"));
      if (urls.length) console.log("             The phone and this computer must be on the SAME Wi-Fi. If the phone cannot open it, right-click\n             allow-phone-access.bat and choose Run as administrator (see README, section 4).");
      else console.log("  Phone    : no Wi-Fi address found. Connect this computer to Wi-Fi first, then restart.");
      console.log("  Database : MySQL '" + config.DB.name + "' at " + config.DB.host + ":" + config.DB.port + " (" + info.total + " questions" + (info.added ? ", " + info.added + " added now" : "") + ")");
      console.log(llm.READY ? "  AI       : connected (" + llm.model() + ")" : "  AI       : no API key found, using offline fallback (see README)");
    });
  } catch (e) {
    console.error("\n" + (e.friendly ? e.message : "Database error: " + e.message));
    console.error("Open the XAMPP Control Panel, click Start on MySQL, then run npm start again.");
    console.error("Check the DB_HOST, DB_USER, and DB_PASSWORD values in your .env file.\n");
    process.exit(1);
  }
}
if (require.main === module) startLocal();

module.exports = app;          // Vercel uses this export
