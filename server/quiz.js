/* Simulator rounds, answers, results, review, AI explanations, and progress (all saved in MySQL) */
const { getPool } = require("./db");
const { requireAuth, limiter } = require("./auth");
const { ROUND_SIZE, QUESTION_SECONDS } = require("./config");
const coach = require("./coach");
const llm = require("./llm");
const { offlineExplanation } = require("./knowledge");

const pool = () => getPool();
const bad = (res, code, msg) => res.status(code).json({ error: msg });

async function answerRows(userId) {
  const [rows] = await pool().query(
    "SELECT module, category, is_correct FROM (SELECT id, module, category, is_correct FROM answers WHERE user_id = ? ORDER BY id DESC LIMIT 3000) t ORDER BY id ASC",
    [userId]
  );
  return rows;
}
const summaryFor = async (userId) => coach.buildSummary(await answerRows(userId));

/* Scores per module: best %, last %, number of finished rounds */
async function scoresFor(userId) {
  const [rows] = await pool().query(
    "SELECT module, MAX(percent) AS best, COUNT(*) AS attempts, SUBSTRING_INDEX(GROUP_CONCAT(percent ORDER BY id DESC), ',', 1) AS last FROM rounds WHERE user_id = ? AND status = 'finished' GROUP BY module",
    [userId]
  );
  const out = {};
  rows.forEach((r) => { out[r.module] = { best: Number(r.best), attempts: Number(r.attempts), last: Number(r.last) }; });
  return out;
}

async function progressFor(userId) {
  const [summary, scores] = await Promise.all([summaryFor(userId), scoresFor(userId)]);
  const topics = {}, modules = {};
  coach.MODULES.forEach((m) => {
    topics[m] = coach.weakAreas(m, summary);
    const s = summary.modules[m];
    modules[m] = s ? { c: s.c, t: s.t, pct: Math.round((s.c / s.t) * 100) } : null;
  });
  const [[{ rounds }]] = await pool().query("SELECT COUNT(*) AS rounds FROM rounds WHERE user_id = ? AND status = 'finished'", [userId]);
  return {
    scores, topics, modules, readiness: summary.readiness, rounds: Number(rounds),
    windows: { topic: coach.TOPIC_WINDOW, module: coach.MODULE_WINDOW, readiness: coach.READINESS_WINDOW, minAnswers: coach.MIN_ANSWERS },
    config: { roundSize: ROUND_SIZE, questionSeconds: QUESTION_SECONDS }
  };
}

/* The result of a finished round (also used to reload the Result page) */
async function roundResult(userId, roundId) {
  const [[round]] = await pool().query("SELECT id, module, status, total, score, percent FROM rounds WHERE id = ? AND user_id = ?", [roundId, userId]);
  if (!round || round.status !== "finished") return null;
  const [ans] = await pool().query("SELECT category, is_correct FROM answers WHERE round_id = ? ORDER BY position", [roundId]);
  const summary = await summaryFor(userId);
  const scores = await scoresFor(userId);
  const c = coach.coachForRound(round.module, ans.map((a) => ({ cat: a.category, correct: Boolean(a.is_correct) })), summary);
  return {
    roundId: round.id, module: round.module, score: round.score, total: round.total, percent: round.percent,
    best: scores[round.module] ? scores[round.module].best : round.percent,
    coach: c, readiness: summary.readiness
  };
}

function mount(app) {
  app.get("/api/progress", requireAuth, async (req, res, next) => {
    try { res.json(await progressFor(req.user.id)); } catch (e) { next(e); }
  });

  /* Start a round: adaptive pick, shuffled questions and choices, balanced position of the correct answer */
  app.post("/api/quiz/start", requireAuth, async (req, res, next) => {
    const module = String((req.body && req.body.module) || "");
    if (!coach.MODULES.includes(module)) return bad(res, 400, "Unknown module.");
    const conn = await pool().getConnection();
    try {
      const [bank] = await conn.query("SELECT id, category, question_text, options, answer FROM questions WHERE module = ? AND is_active = 1", [module]);
      if (!bank.length) return bad(res, 404, "No questions for this module.");
      const summary = await summaryFor(req.user.id);
      const picked = coach.pickQuestions(bank.map((q) => ({ id: q.id, category: q.category, row: q })), module, summary, ROUND_SIZE);
      const positions = coach.balancedPositions(picked.length, Math.max(...picked.map((p) => JSON.parse(p.row.options).length)));
      const questions = picked.map((p, i) => {
        const opts = JSON.parse(p.row.options);
        const order = coach.arrangeOptions(opts, p.row.answer, positions[i] % opts.length);
        return { position: i, id: p.row.id, text: p.row.question_text, cat: p.row.category, options: order };
      });
      await conn.beginTransaction();
      await conn.query("UPDATE rounds SET status = 'abandoned' WHERE user_id = ? AND status = 'in_progress'", [req.user.id]);
      const [r] = await conn.query("INSERT INTO rounds (user_id, module, total) VALUES (?, ?, ?)", [req.user.id, module, questions.length]);
      await conn.query("INSERT INTO round_questions (round_id, position, question_id, options_order) VALUES ?",
        [questions.map((q) => [r.insertId, q.position, q.id, JSON.stringify(q.options)])]);
      await conn.commit();
      res.json({ roundId: r.insertId, module, total: questions.length, seconds: QUESTION_SECONDS, questions });
    } catch (e) { await conn.rollback().catch(() => {}); next(e); } finally { conn.release(); }
  });

  /* Save one answer. The server decides if it is correct and only returns true or false. */
  app.post("/api/quiz/:id/answer", requireAuth, async (req, res, next) => {
    try {
      const id = Number(req.params.id), position = Number(req.body && req.body.position);
      const timedOut = Boolean(req.body && req.body.timedOut);
      const [[round]] = await pool().query("SELECT id, module, status, total FROM rounds WHERE id = ? AND user_id = ?", [id, req.user.id]);
      if (!round) return bad(res, 404, "Round not found.");
      if (round.status !== "in_progress") return bad(res, 409, "This round is no longer active.");
      if (!Number.isInteger(position) || position < 0 || position >= round.total) return bad(res, 400, "Invalid question.");
      const [[{ n }]] = await pool().query("SELECT COUNT(*) AS n FROM answers WHERE round_id = ?", [id]);
      if (position !== Number(n)) return bad(res, 409, "Answer the questions in order.");
      const [[rq]] = await pool().query(
        "SELECT rq.question_id, rq.options_order, q.answer, q.category FROM round_questions rq JOIN questions q ON q.id = rq.question_id WHERE rq.round_id = ? AND rq.position = ?",
        [id, position]
      );
      let chosen = null;
      if (!timedOut) {
        chosen = String((req.body && req.body.choice) == null ? "" : req.body.choice);
        if (!JSON.parse(rq.options_order).includes(chosen)) return bad(res, 400, "Invalid choice.");
      }
      const correct = !timedOut && chosen === rq.answer;
      const timeMs = Math.max(0, Math.min(120000, Math.round(Number(req.body && req.body.timeMs) || 0)));
      await pool().query(
        "INSERT INTO answers (round_id, user_id, module, question_id, category, position, chosen, is_correct, timed_out, time_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [id, req.user.id, round.module, rq.question_id, rq.category, position, chosen, correct ? 1 : 0, timedOut ? 1 : 0, timeMs]
      );
      res.json({ correct });
    } catch (e) { next(e); }
  });

  app.post("/api/quiz/:id/finish", requireAuth, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const [[round]] = await pool().query("SELECT id, module, status, total FROM rounds WHERE id = ? AND user_id = ?", [id, req.user.id]);
      if (!round) return bad(res, 404, "Round not found.");
      if (round.status === "in_progress") {
        const [[{ n, s }]] = await pool().query("SELECT COUNT(*) AS n, COALESCE(SUM(is_correct), 0) AS s FROM answers WHERE round_id = ?", [id]);
        if (Number(n) < round.total) return bad(res, 409, "Please answer all questions first.");
        await pool().query("UPDATE rounds SET status = 'finished', score = ?, percent = ?, finished_at = NOW() WHERE id = ?",
          [Number(s), Math.round((Number(s) / round.total) * 100), id]);
      }
      const result = await roundResult(req.user.id, id);
      if (!result) return bad(res, 409, "Round is not finished.");
      res.json(result);
    } catch (e) { next(e); }
  });

  app.get("/api/quiz/:id/summary", requireAuth, async (req, res, next) => {
    try {
      const result = await roundResult(req.user.id, Number(req.params.id));
      if (!result) return bad(res, 404, "Result not found.");
      res.json(result);
    } catch (e) { next(e); }
  });

  /* Review: only for finished rounds. This is the only place that shows the correct answers. */
  app.get("/api/quiz/:id/review", requireAuth, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const [[round]] = await pool().query("SELECT id, module, status, total, score, percent FROM rounds WHERE id = ? AND user_id = ?", [id, req.user.id]);
      if (!round || round.status !== "finished") return bad(res, 404, "Review is available after you finish the round.");
      const [rows] = await pool().query(
        "SELECT rq.position, rq.options_order, q.question_text, q.category, q.answer, a.chosen, a.is_correct, a.timed_out " +
        "FROM round_questions rq JOIN questions q ON q.id = rq.question_id LEFT JOIN answers a ON a.round_id = rq.round_id AND a.position = rq.position " +
        "WHERE rq.round_id = ? ORDER BY rq.position", [id]);
      res.json({
        roundId: round.id, module: round.module, score: round.score, total: round.total, percent: round.percent,
        items: rows.map((r) => ({
          position: r.position, text: r.question_text, cat: r.category, options: JSON.parse(r.options_order),
          chosen: r.chosen, correct: Boolean(r.is_correct), timedOut: Boolean(r.timed_out), answer: r.answer
        }))
      });
    } catch (e) { next(e); }
  });

  /* "Explain why (AI)": for any question of a finished round, right or wrong */
  app.post("/api/quiz/:id/explain", requireAuth, limiter("explain", 30, 60000, (req) => String(req.user && req.user.id)), async (req, res, next) => {
    try {
      const id = Number(req.params.id), position = Number(req.body && req.body.position);
      const [[row]] = await pool().query(
        "SELECT r.module, q.id AS qid, q.question_text, q.category, q.answer, a.chosen, a.timed_out FROM rounds r " +
        "JOIN round_questions rq ON rq.round_id = r.id JOIN questions q ON q.id = rq.question_id " +
        "JOIN answers a ON a.round_id = r.id AND a.position = rq.position " +
        "WHERE r.id = ? AND r.user_id = ? AND r.status = 'finished' AND rq.position = ?", [id, req.user.id, position]);
      if (!row) return bad(res, 404, "Explanation is available after you finish the round.");
      const chosen = row.chosen || "";
      const [cached] = await pool().query("SELECT explanation FROM ai_explanations WHERE question_id = ? AND chosen = ?", [row.qid, chosen]);
      if (cached.length) return res.json({ text: cached[0].explanation, source: "ai", cached: true });
      if (llm.READY) {
        try {
          const timedOut = !chosen;
          const result = timedOut ? "Time ran out before the student answered." : chosen === row.answer ? "The student answered correctly." : "The student answered incorrectly.";
          const prompt = "Module: " + coach.MODULE_NAMES[row.module] + "\nScenario: " + row.question_text +
            "\nStudent answered: " + (chosen || "(no answer, time ran out)") + "\nCorrect answer: " + row.answer + "\nResult: " + result +
            "\nIn 2 to 4 short sentences, explain why the correct answer is right" + (timedOut ? "." : chosen !== row.answer ? " and why the student's answer is not." : ".") +
            "\nWrite in English only. Do not use Tagalog or Taglish.";
          const text = await llm.askModel([{ role: "user", parts: [{ text: prompt }] }], llm.ENGLISH_ONLY);
          await pool().query("INSERT IGNORE INTO ai_explanations (question_id, chosen, explanation) VALUES (?, ?, ?)", [row.qid, chosen, text]);
          return res.json({ text, source: "ai", cached: false });
        } catch (e) { console.error("explain:", e.message, e.cause && e.cause.code ? "[" + e.cause.code + "]" : ""); }
      }
      res.json({ text: offlineExplanation(row.module, { answer: row.answer, category: row.category }, row.chosen), source: "offline" });
    } catch (e) { next(e); }
  });

  /* "Ask DriveSmart" chatbot */
  const clip = (v, n) => String(v == null ? "" : v).slice(0, n);
  app.post("/api/chat", requireAuth, limiter("chat", 30, 60000, (req) => String(req.user && req.user.id)), async (req, res) => {
    if (!llm.READY) return res.status(503).json({ error: "AI not configured" });
    const message = clip(req.body && req.body.message, 500);
    if (!message) return bad(res, 400, "Empty message");
    const history = Array.isArray(req.body.history) ? req.body.history.slice(-6) : [];
    const contents = history.filter((m) => m && typeof m.text === "string")
      .map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: clip(m.text, 500) }] }));
    contents.push({ role: "user", parts: [{ text: message }] });
    const ctx = (Array.isArray(req.body.context) ? req.body.context : []).slice(0, 3).map((c) => "- " + clip(c, 400));
    const extra = ctx.length ? "Reference material from the DriveSmart reviewer (use it when relevant):\n" + ctx.join("\n") : "";
    try { res.json({ text: await llm.askModel(contents, extra) }); }
    catch (e) { console.error("chat:", e.message, e.cause && e.cause.code ? "[" + e.cause.code + "]" : ""); bad(res, 502, "AI unavailable"); }
  });
}

module.exports = { mount };
