/* DriveSmart PH - core helpers shared by all screens (namespace: window.DS) */
(function () {
  "use strict";
  const DS = (window.DS = { screens: {}, state: { user: null, progress: null, round: null, results: {}, aiOnline: false, chatHistory: [], installPrompt: null } });

  DS.$ = (s, el = document) => el.querySelector(s);
  DS.$$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  DS.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const { $, $$, esc } = DS;
  DS.app = $("#app");

  /* ---------- icons (inline SVG) ---------- */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    settings: '<path d="M4 6h9"/><path d="M17 6h3"/><circle cx="15" cy="6" r="2"/><path d="M4 12h3"/><path d="M11 12h9"/><circle cx="9" cy="12" r="2"/><path d="M4 18h9"/><path d="M17 18h3"/><circle cx="15" cy="18" r="2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    sparkles: '<path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    light: '<rect x="8" y="2" width="8" height="20" rx="3"/><circle cx="12" cy="7" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="17" r="1.4"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1"/><path d="M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10.5 10.5 0 0 0 5.4-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    download: '<path d="M12 4v12"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7"/><path d="M12 17h.01"/>'
  };
  DS.ic = (n) => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + "</svg>";

  /* ---------- modules ---------- */
  DS.MODULES = [
    { id: "traffic-light", name: "Traffic Light", blurb: "Test your response at traffic lights.", img: "img_traffic_light.png" },
    { id: "pedestrian", name: "Pedestrian Crossing", blurb: "Practice yielding to pedestrians.", img: "img_pedestrian_crossing.png" },
    { id: "right-of-way", name: "Right-of-Way", blurb: "Understand who goes first in intersections.", img: "img_right_of_way.png" },
    { id: "lane-use", name: "Lane Use", blurb: "Choose the correct lane for safety.", img: "img_lane_use.png" }
  ];
  DS.modOf = (id) => DS.MODULES.find((m) => m.id === id);

  /* ---------- talking to the server ---------- */
  /* ---------- loading indicators (top bar, "still loading" note, button spinners, skeletons) ---------- */
  const net = { count: 0, show: null, slow: null };
  const mk = (tag, id, cls, html) => { const e = document.createElement(tag); e.id = id; e.className = cls; if (html) e.innerHTML = html; document.body.appendChild(e); return e; };
  const netbar = mk("div", "netbar", "netbar", "<i></i>"); netbar.setAttribute("aria-hidden", "true");
  const slowNote = mk("div", "slowNote", "slownote hidden", '<span class="btn-spin" aria-hidden="true"></span><span>Still loading... the server may be waking up. This can take a few seconds.</span>');
  slowNote.setAttribute("role", "status");
  const srStatus = mk("div", "srStatus", "sr-only"); srStatus.setAttribute("role", "status"); srStatus.setAttribute("aria-live", "polite");
  const netStart = () => {
    if (++net.count !== 1) return;
    net.show = setTimeout(() => { netbar.classList.add("on"); srStatus.textContent = "Loading"; document.body.setAttribute("aria-busy", "true"); }, 200);   // only when it takes longer than 0.2 s
    net.slow = setTimeout(() => slowNote.classList.remove("hidden"), 4000);                                                                          // and a note after 4 s
  };
  const netEnd = () => {
    net.count = Math.max(0, net.count - 1);
    if (net.count) return;
    clearTimeout(net.show); clearTimeout(net.slow);
    netbar.classList.remove("on"); slowNote.classList.add("hidden"); srStatus.textContent = ""; document.body.removeAttribute("aria-busy");
  };
  // Button spinner: DS.busy(button, "Saving...") shows a spinner and disables the button. Call the returned function to restore it.
  DS.busy = function (btn, text) {
    if (!btn) return function () {};
    const html = btn.innerHTML;
    btn.disabled = true; btn.classList.add("is-busy"); btn.setAttribute("aria-busy", "true");
    btn.innerHTML = '<span class="btn-spin" aria-hidden="true"></span><span>' + esc(text || "Please wait...") + "</span>";
    return function done() { btn.innerHTML = html; btn.classList.remove("is-busy"); btn.removeAttribute("aria-busy"); btn.disabled = false; };
  };
  // Placeholder shapes shown while a page loads its data
  DS.skeleton = function (kind) {
    const sr = '<span class="sr-only">Loading</span>';
    if (kind === "sim") return '<div class="sk-wrap" aria-hidden="true"><div class="sk sk-title"></div><div class="sk sk-line"></div><div class="sk-grid">' + '<div class="sk sk-modcard"></div>'.repeat(4) + "</div></div>" + sr;
    if (kind === "profile") return '<div class="sk-wrap" aria-hidden="true"><div class="sk sk-banner"></div><div class="sk sk-card"></div><div class="sk-grid">' + '<div class="sk sk-modcard short"></div>'.repeat(2) + "</div></div>" + sr;
    return '<div class="sk-wrap" aria-hidden="true"><div class="sk sk-banner"></div><div class="sk-row">' + '<div class="sk sk-stat"></div>'.repeat(3) + '</div><div class="sk sk-card"></div><div class="sk-row">' + '<div class="sk sk-tile"></div>'.repeat(3) + "</div></div>" + sr;
  };
  // Loads the progress numbers; shows the placeholders only if it takes longer than 0.2 s (so fast loads do not flicker)
  DS.loadProgress = async function (kind) {
    const t = setTimeout(() => { DS.app.innerHTML = DS.skeleton(kind); }, 200);
    try { return await DS.getProgress(); } finally { clearTimeout(t); }
  };
  // When a page cannot load: say so and offer Try again
  DS.retryView = function (err) {
    DS.app.innerHTML = '<div class="loading retry"><p><b>Could not load this page.</b></p><p class="muted small">' + esc((err && err.message) || "Please check your internet connection.") + '</p><button class="btn-primary" id="retryBtn" type="button">Try again</button></div>';
    const b = $("#retryBtn"); if (b) b.addEventListener("click", () => DS.route());
  };

  const rawApi = async function (method, url, body) {
    let res;
    try {
      res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" });
    } catch (e) {
      const err = new Error("Cannot reach the server. Check your connection and that the server is running.");
      err.network = true; throw err;
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* no body */ }
    if (!res.ok) {
      const err = new Error((data && data.error) || "Request failed (" + res.status + ")");
      err.status = res.status; err.errors = data && data.errors; err.retryAfter = data && data.retryAfter; throw err;
    }
    return data;
  };
  DS.api = async function (method, url, body) {
    netStart();
    try { return await rawApi(method, url, body); } finally { netEnd(); }
  };
  DS.getProgress = async () => (DS.state.progress = await DS.api("GET", "/api/progress"));

  /* ---------- toast ---------- */
  let toastTimer = null;
  DS.toast = function (msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.remove("hidden");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add("hidden"), 4500);
  };
  // One place to react to errors: logged out => login page, anything else => a message
  DS.fail = function (err) {
    if (err && err.status === 401) { DS.state.user = null; DS.resetSession(); DS.go("login"); return; }
    DS.toast((err && err.message) || "Something went wrong.");
  };

  /* ---------- sound (Web Audio) ---------- */
  // First time on this device -> "Welcome"; after the person has logged in or signed up here -> "Welcome back"
  DS.hasVisited = () => { try { return localStorage.getItem("drivesmart.visited") === "1"; } catch (e) { return false; } };
  DS.markVisited = () => { try { localStorage.setItem("drivesmart.visited", "1"); } catch (e) { /* ignore */ } };
  DS.soundOn = () => { try { return localStorage.getItem("drivesmart.sound") !== "off"; } catch (e) { return true; } };
  DS.setSound = (on) => { try { localStorage.setItem("drivesmart.sound", on ? "on" : "off"); } catch (e) { /* ignore */ } };
  let audioCtx = null;
  function beep(freq, dur, type, when) {
    if (!DS.soundOn()) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t = audioCtx.currentTime + (when || 0);
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* audio not available */ }
  }
  DS.playCorrect = () => { beep(784, 0.14); beep(1047, 0.2, "sine", 0.14); };
  DS.playWrong = () => beep(196, 0.35, "sawtooth");

  /* ---------- modal + dialogs ---------- */
  DS.showModal = function (title, html) {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    $("#modal").classList.remove("hidden");
  };
  const closeModal = () => $("#modal").classList.add("hidden");
  DS.closeModal = closeModal;
  $("#modalClose").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modal").classList.contains("hidden") && $("#dialog").classList.contains("hidden")) closeModal(); });

  // Plain-text dialog (headings in capitals are bold) with a Close button
  DS.showInfo = function (item) {
    const html = item[1].split("\n").map((line) => {
      const t = esc(line);
      return /^(\d+\. )?[A-Z][A-Z0-9 &()'\/-]{3,}$/.test(line.trim()) ? "<b>" + t + "</b>" : t;
    }).join("\n");
    DS.showModal(item[0], '<div class="info-text">' + html + '</div><div class="row"><button class="btn-primary" id="infoClose" type="button">Close</button></div>');
    $("#infoClose").addEventListener("click", closeModal);
  };

  // App-styled replacement for confirm()/alert(). Returns a Promise<boolean>.
  DS.dialog = function ({ title, message, ok = "OK", cancel = "", danger = false }) {
    return new Promise((resolve) => {
      const box = $("#dialog"), okB = $("#dlgOk"), cB = $("#dlgCancel");
      $("#dlgTitle").textContent = title; $("#dlgMsg").textContent = message;
      okB.textContent = ok; okB.className = danger ? "btn-danger-solid" : "btn-primary";
      cB.textContent = cancel; cB.classList.toggle("hidden", !cancel);
      box.classList.remove("hidden");
      const onKey = (e) => { if (e.key === "Escape") done(false); };
      const done = (v) => {
        box.classList.add("hidden"); okB.onclick = cB.onclick = box.onclick = null;
        document.removeEventListener("keydown", onKey); resolve(v);
      };
      okB.onclick = () => done(true); cB.onclick = () => done(false);
      box.onclick = (e) => { if (e.target === box) done(false); };
      document.addEventListener("keydown", onKey);
      (danger && cancel ? cB : okB).focus();
    });
  };
  DS.confirm = (o) => DS.dialog(Object.assign({ cancel: "Cancel" }, o));

  /* ---------- routing ---------- */
  DS.go = (path) => { location.hash = "#/" + path; };
  DS.routeToken = 0;
  DS.resetSession = function () {           // forget everything that belongs to the previous user
    if (DS.stopTimer) DS.stopTimer();
    const s = DS.state;
    s.round = null; s.results = {}; s.progress = null; s.chatHistory = [];
    $("#chatLog").innerHTML = ""; $("#chatChips").classList.remove("hidden"); $("#chat").classList.add("hidden");
  };

  DS.route = async function () {
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/");
    const name = parts[0] || "splash";
    const open = ["splash", "login", "signup", "forgot", "faq"];   // pages that can be opened without logging in
    const s = DS.state;
    if (!s.user && !open.includes(name)) return DS.go("login");
    if (s.user && (name === "login" || name === "signup" || name === "forgot")) return DS.go("home");
    if (name !== "sim" && DS.stopTimer) DS.stopTimer();
    $("#topbar").classList.toggle("hidden", name === "splash" || !s.user);
    $$("#nav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === name));
    window.scrollTo(0, 0);
    DS.app.classList.remove("enter"); void DS.app.offsetWidth; DS.app.classList.add("enter");
    const token = ++DS.routeToken;
    const screen = DS.screens[name] || DS.screens.home;
    try { await screen(parts[1], token); } catch (err) {
      if (token !== DS.routeToken) return;
      if (err.status === 404) { DS.toast(err.message); return DS.go("home"); }   // e.g. an old result link that no longer exists
      DS.fail(err);
      if (err.status !== 401) DS.retryView(err);
    }
  };
  DS.stale = (token) => token !== DS.routeToken;      // true when the user already moved to another screen

  /* nice-to-have helpers used by several screens */
  // Copies text to the clipboard (and tells the user). Works on HTTPS and localhost; has a fallback for older browsers.
  DS.copyText = async function (text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      try {
        const t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(t); t.select(); ok = document.execCommand("copy"); t.remove();
      } catch (e2) { ok = false; }
    }
    DS.toast(ok ? "Link copied." : "Could not copy. Press and hold the link to copy it.");
    if (ok && btn) { const old = btn.textContent; btn.textContent = "Copied!"; setTimeout(() => { if (btn.isConnected) btn.textContent = old; }, 2000); }
    return ok;
  };
  DS.fullName = (u) => (u.firstName + " " + u.lastName).trim();
  DS.barClass = (pct) => (pct < 50 ? "low" : pct < 80 ? "mid" : "high");
  DS.weakRow = (w) => '<div class="weak-row"><span>' + esc(w.name) + '</span><div class="bar ' + DS.barClass(w.pct) + '"><i style="width:' + w.pct + '%"></i></div><b>' + w.pct + "%</b></div>";
  DS.loading = (msg) => { DS.app.innerHTML = '<div class="loading"><div class="spinner" aria-hidden="true"></div><p>' + esc(msg || "Loading...") + "</p></div>"; };
})();
