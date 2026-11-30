/* DriveSmart PH - browser side of the "Ask DriveSmart" chatbot (Feature 4).
   Features 1 to 3 (Adaptive Practice, AI Coach, Explain why) are calculated on the server (see server/coach.js). */
(function () {
  const D = () => window.DRIVE_DATA;

  const STOP_WORDS = new Set("a an the is are was were be to of in on at for and or do does did what when how why which who can i you my me it this that with from by as if should must may about mean means sign signs rule rules".split(" "));
  function tokens(s) {
    return s.toLowerCase().replace(/u[\s-]?turn/g, "uturn").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  }

  // Simple keyword search over the app's own Traffic Rules and Road Signs
  function retrieveContext(query, k = 3) {
    const qt = tokens(query);
    if (!qt.length) return [];
    const docs = [];
    D().rules.forEach((r) => r.items.forEach((it) => docs.push({ kind: "Traffic Rules - " + r.title, title: it.title, text: it.text })));
    D().signs.forEach((s) => docs.push({ kind: s.cat + " Sign", title: s.title, text: s.desc }));
    return docs
      .map((d) => {
        const titleT = tokens(d.title), bodyT = tokens(d.text);
        let score = 0;
        qt.forEach((w) => {
          if (titleT.some((t) => t.startsWith(w) || w.startsWith(t))) score += 3;
          if (bodyT.some((t) => t.startsWith(w) || w.startsWith(t))) score += 1;
        });
        return { d, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, k)
      .map((x) => x.d);
  }

  async function postJSON(url, body) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 50000);
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal, credentials: "same-origin" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  async function health() {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      return res.ok ? await res.json() : { ai: false };
    } catch (e) { return { ai: false }; }
  }

  // Feature 4: returns { text, source: "ai" | "offline" }
  async function chat(message, history) {
    const context = retrieveContext(message).map((d) => d.kind + " | " + d.title + ": " + d.text);
    try {
      const data = await postJSON("/api/chat", { message, history: history.slice(-6), context });
      if (!data.text) throw new Error("empty");
      return { text: data.text, source: "ai" };
    } catch (e) {
      const hits = retrieveContext(message, 2);
      if (!hits.length) {
        return { source: "offline", text: "I am in offline mode and could not find that in the Traffic Rules or Road Signs. Try words like overtaking, parking, yellow box, flashing red, or the name of a sign." };
      }
      return { source: "offline", text: "Offline mode. Here is what the DriveSmart reviewer says:\n\n" + hits.map((d) => d.title + ": " + d.text).join("\n\n") };
    }
  }

  window.AI = { retrieveContext, health, chat };
})();
