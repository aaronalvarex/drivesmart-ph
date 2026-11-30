/* AI Coach and Adaptive Practice: all the formulas live here (pure functions, easy to test).

   Windows (only the most recent answers count, so improvement shows up):
     Topic accuracy     = correct / answered over the last 10 answers of that topic
     Module accuracy    = correct / answered over the last 20 answers of that module
     Driver Readiness   = correct / answered over the last 50 answers of all modules (needs at least 10)
   Adaptive Practice weight: never tried = 1.5, otherwise 1 + 2 x (1 - topic accuracy)
*/
const crypto = require("crypto");

const MODULES = ["traffic-light", "pedestrian", "right-of-way", "lane-use"];
const MODULE_NAMES = { "traffic-light": "Traffic Light", pedestrian: "Pedestrian Crossing", "right-of-way": "Right-of-Way", "lane-use": "Lane Use" };
const TOPIC_WINDOW = 10, MODULE_WINDOW = 20, READINESS_WINDOW = 50, MIN_ANSWERS = 10;
const WEAK_BELOW = 0.8;          // shown as a weak area
const FOCUS_BELOW = 0.7;         // "Focus" tag in the Simulator menu

function prettyCategory(cat, module) {
  const name = cat.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return module === "traffic-light" ? name + " Light" : name;
}

const tally = (list) => ({ c: list.filter(Boolean).length, t: list.length });

/* rows: [{ module, category, is_correct }] from the oldest to the newest answer */
function buildSummary(rows) {
  const topicLists = {}, moduleLists = {}, all = [];
  rows.forEach((r) => {
    const ok = Boolean(r.is_correct);
    ((topicLists[r.module] = topicLists[r.module] || {})[r.category] = topicLists[r.module][r.category] || []).push(ok);
    (moduleLists[r.module] = moduleLists[r.module] || []).push(ok);
    all.push(ok);
  });
  const topics = {}, modules = {};
  Object.entries(topicLists).forEach(([m, cats]) => {
    topics[m] = {};
    Object.entries(cats).forEach(([cat, list]) => { topics[m][cat] = tally(list.slice(-TOPIC_WINDOW)); });
  });
  Object.entries(moduleLists).forEach(([m, list]) => { modules[m] = tally(list.slice(-MODULE_WINDOW)); });
  const recent = tally(all.slice(-READINESS_WINDOW));
  return { topics, modules, readiness: readiness(recent, all.length) };
}

function readiness(recent, lifetimeAnswered) {
  const pct = recent.t ? Math.round((recent.c / recent.t) * 100) : 0;
  const base = { c: recent.c, t: recent.t, pct, answered: lifetimeAnswered };
  if (recent.t < MIN_ANSWERS) return Object.assign(base, { level: "Not rated yet", hint: "Answer at least " + MIN_ANSWERS + " questions to get your Driver Readiness Level." });
  if (pct >= 85) return Object.assign(base, { level: "Road-Ready", hint: "Excellent. Keep your skills sharp with regular practice." });
  if (pct >= 60) return Object.assign(base, { level: "Improving", hint: "You are getting there. Focus on your weak topics." });
  return Object.assign(base, { level: "Beginner", hint: "Review the Traffic Rules and keep practicing." });
}

const accOf = (s) => (s && s.t ? s.c / s.t : null);

/* Topics of a module with their recent accuracy, weakest first */
function weakAreas(module, summary) {
  const cats = summary.topics[module] || {};
  return Object.entries(cats)
    .map(([cat, s]) => ({ cat, name: prettyCategory(cat, module), c: s.c, t: s.t, acc: s.c / s.t, pct: Math.round((s.c / s.t) * 100) }))
    .sort((a, b) => a.acc - b.acc);
}

function recommendNext(current, summary) {
  const unplayed = MODULES.find((m) => !summary.modules[m]);
  if (unplayed) return { module: unplayed, reason: "You have not tried this module yet." };
  const ranked = MODULES.map((m) => ({ m, a: accOf(summary.modules[m]) })).sort((x, y) => x.a - y.a);
  const pick = ranked[0].m === current && ranked.length > 1 ? ranked[1] : ranked[0];
  return { module: pick.m, reason: "This is your lowest-scoring module (" + Math.round(pick.a * 100) + "% correct recently)." };
}

/* roundAnswers: [{ cat, correct }] */
function coachForRound(module, roundAnswers, summary) {
  const wrongBy = {};
  roundAnswers.forEach((a) => { if (!a.correct) wrongBy[a.cat] = (wrongBy[a.cat] || 0) + 1; });
  const wrongCats = Object.keys(wrongBy).sort((a, b) => wrongBy[b] - wrongBy[a]);
  const weak = weakAreas(module, summary).filter((w) => w.acc < WEAK_BELOW);
  const lines = [];
  lines.push(wrongCats.length === 0
    ? "Perfect round. You answered every scenario correctly."
    : "In this round you missed " + prettyCategory(wrongCats[0], module) + " (" + wrongBy[wrongCats[0]] + " wrong).");
  if (weak.length) lines.push("Your weakest topic recently is " + weak[0].name + " (" + weak[0].pct + "% correct). Your next round will include more of these questions.");
  else if (wrongCats.length === 0) lines.push("All your topics in this module are above 80%. Try another module.");
  return { message: lines.join(" "), weak: weak.slice(0, 3), next: recommendNext(module, summary) };
}

/* ---------- random helpers (crypto-grade randomness) ---------- */
const rnd = (n) => crypto.randomInt(n);
function shuffle(arr) {                      // Fisher-Yates
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* Adaptive Practice: weighted random pick without repeats. bank: [{ id, category }] */
function pickQuestions(bank, module, summary, count) {
  const weight = (q) => {
    const s = summary.topics[module] && summary.topics[module][q.category];
    const acc = accOf(s);
    return acc === null ? 1.5 : 1 + 2 * (1 - acc);
  };
  const pool = bank.map((q) => ({ q, w: weight(q) }));
  const picked = [];
  while (picked.length < count && pool.length) {
    const total = pool.reduce((sum, p) => sum + p.w, 0);
    let r = Math.random() * total, i = 0;
    while (i < pool.length - 1 && r >= pool[i].w) { r -= pool[i].w; i++; }
    picked.push(pool.splice(i, 1)[0].q);
  }
  return picked;                              // already in random order
}

/* Positions for the correct answer: every position used evenly, never the same twice in a row */
function balancedPositions(n, k) {
  const out = [];
  while (out.length < n) {
    let block = shuffle(Array.from({ length: k }, (_, i) => i));
    if (out.length && block[0] === out[out.length - 1] && k > 1) block = block.slice(1).concat(block[0]);
    out.push(...block);
  }
  return out.slice(0, n);
}

/* Shuffle the choices so that the correct answer sits at index `pos` */
function arrangeOptions(options, answer, pos) {
  const others = shuffle(options.filter((o) => o !== answer));
  const p = Math.min(pos, others.length);
  others.splice(p, 0, answer);
  return others;
}

module.exports = {
  MODULES, MODULE_NAMES, TOPIC_WINDOW, MODULE_WINDOW, READINESS_WINDOW, MIN_ANSWERS, WEAK_BELOW, FOCUS_BELOW,
  prettyCategory, buildSummary, weakAreas, recommendNext, coachForRound, pickQuestions, balancedPositions, arrangeOptions, shuffle
};
