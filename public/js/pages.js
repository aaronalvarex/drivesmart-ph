/* DriveSmart PH - Splash, Home, Simulator menu, Road Signs, Traffic Rules, Settings, Profile, and the formula guide */
(function () {
  "use strict";
  const DS = window.DS;
  const { $, $$, esc, ic, state, api, go, modOf, MODULES } = DS;
  const pctOf = (c, t) => (t ? Math.round((c / t) * 100) : 0);

  /* ---------- Splash ---------- */
  DS.screens.splash = async function () {
    DS.app.innerHTML = '<div class="center-screen"><img src="img/splash_logo.png" alt="DriveSmart PH"><p class="muted">Learn, Practice, Drive Safe.</p></div>';
    setTimeout(() => { if (location.hash.replace(/^#\/?/, "") === "splash" || !location.hash) go(state.user ? "home" : "login"); }, 1100);
  };

  /* ---------- "How is this computed?" ---------- */
  DS.showFormulas = async function (lastResult) {
    let p = state.progress;
    try { p = await DS.getProgress(); } catch (e) { /* show the formulas without numbers */ }
    const r = p && p.readiness, W = (p && p.windows) || { topic: 10, module: 20, readiness: 50, minAnswers: 10 };
    const ex1 = lastResult ? lastResult.score + " ÷ " + lastResult.total + " × 100 = <b>" + lastResult.percent + "%</b>" : "7 ÷ 10 × 100 = <b>70%</b>";
    let weakest = null;
    if (p) MODULES.forEach((m) => { const w = p.topics[m.id].find((x) => x.acc < 0.8); if (w && (!weakest || w.acc < weakest.w.acc)) weakest = { m, w }; });
    const ex3 = weakest ? esc(weakest.w.name) + " (" + esc(weakest.m.name) + "): " + weakest.w.c + " ÷ " + weakest.w.t + " × 100 = <b>" + weakest.w.pct + "%</b>" : "Yellow Light: 3 ÷ 8 × 100 = <b>38%</b> (example)";
    const ex4 = r && r.t >= W.minAnswers ? r.c + " ÷ " + r.t + " × 100 = <b>" + r.pct + "%</b> &rarr; <b>" + esc(r.level) + "</b>" : "38 ÷ 50 × 100 = <b>76%</b> &rarr; <b>Improving</b> (example)";
    const html = `<div class="formula">
      <p class="muted">These are the exact formulas used by DriveSmart PH. The examples use your own numbers when you have them.</p>
      <h4>1. Round accuracy (Result screen)</h4>
      <code>correct answers ÷ number of questions × 100</code><div class="ex">Example: ${ex1}</div>
      <h4>2. Best Score</h4>
      <code>the highest round accuracy you got in that simulator</code>
      <h4>3. Topic accuracy (Weak areas)</h4>
      <code>correct ÷ answered, in your last ${W.topic} answers of that topic</code><div class="ex">Example: ${ex3}</div>
      <div class="note">A topic is a weak area below 80% and gets a "Focus" tag below 70%. Bar colors: red below 50%, amber below 80%, green from 80%.</div>
      <h4>4. Driver Readiness Level (Home and Profile)</h4>
      <code>correct ÷ answered, in your last ${W.readiness} answers in all simulators</code><div class="ex">Example: ${ex4}</div>
      <div class="note">Needs at least ${W.minAnswers} answers. Road-Ready: 85% and up. Improving: 60% to 84%. Beginner: below 60%. Only recent answers count, so your level goes up as you improve.</div>
      <h4>5. Adaptive Practice (which questions you get)</h4>
      <code>weight = 1.5 if the topic is new, otherwise 1 + 2 × (1 − topic accuracy)</code>
      <div class="note">Accuracy 100% gives weight 1.0, 50% gives 2.0, and 0% gives 3.0. A higher weight means a higher chance that a question from that topic is picked.</div>
      <h4>6. Recommended next module</h4>
      <code>a module you have not played yet, otherwise the module with the lowest recent accuracy (last ${W.module} answers)</code>
      <div class="note"><b>Important:</b> Adaptive Practice and the AI Coach use rules and statistics calculated from your saved answers. They are not machine learning. Explain why and Ask DriveSmart use a generative AI model.</div>
      <div class="row"><button class="btn-primary" id="fClose" type="button">Close</button></div></div>`;
    DS.showModal("How is this computed?", html);
    $("#fClose").addEventListener("click", DS.closeModal);
  };

  /* ---------- Home ---------- */
  DS.screens.home = async function (_, token) {
    const p = await DS.loadProgress("home");
    if (DS.stale(token)) return;
    const r = p.readiness, u = state.user;
    let weakAll = null;
    MODULES.forEach((m) => { const w = p.topics[m.id].find((x) => x.acc < 0.8); if (w && (!weakAll || w.acc < weakAll.w.acc)) weakAll = { m, w }; });
    const coachLine = r.t < p.windows.minAnswers ? "Play a few simulator rounds and the AI Coach will find your weak topics."
      : weakAll ? "Focus on " + weakAll.w.name + " in " + weakAll.m.name + " (" + weakAll.w.pct + "% correct recently)." : r.hint;
    DS.app.innerHTML = `
      <section class="hero"><div class="hero-text"><span class="hero-tag">DRIVESMART PH</span><h1>Welcome, ${esc(u.firstName)}!</h1><p>Let's continue your road safety journey.</p><a class="btn-light" href="#/simulator">Start practicing</a></div><img class="hero-car" src="img/car1.png" alt=""></section>
      <div class="home-stats">
        <div class="card mini"><b>${r.answered}</b><span>Questions answered</span></div>
        <div class="card mini"><b>${r.t ? r.pct + "%" : "-"}</b><span>Recent accuracy (last ${p.windows.readiness})</span></div>
        <div class="card mini"><b>${p.rounds}</b><span>Rounds played</span></div>
      </div>
      <div class="card coach-strip">
        <div><div class="muted small-caps">AI COACH &middot; DRIVER READINESS</div><div class="level">${esc(r.level)}${r.t >= p.windows.minAnswers ? " (" + r.pct + "%)" : ""}</div></div>
        <div class="grow">${esc(coachLine)}</div>
        <div class="row tight"><button class="btn-secondary" id="how" type="button">${ic("info")} How is this computed?</button><button class="btn-secondary" id="askBtn" type="button">Ask DriveSmart</button></div>
      </div>
      <div class="section-title">MAIN MENU</div>
      <div class="grid cols2">
        <a class="card menu-card" href="#/simulator"><div class="menu-ico bg-blue">${ic("light")}</div><div><h3>Simulator</h3><div class="muted">Practice safe driving in real road situations</div></div></a>
        <a class="card menu-card" href="#/signs"><div class="menu-ico bg-yellow">${ic("alert")}</div><div><h3>Road Signs</h3><div class="muted">Learn Philippine road signs</div></div></a>
        <a class="card menu-card" href="#/rules"><div class="menu-ico bg-purple">${ic("book")}</div><div><h3>Traffic Rules</h3><div class="muted">Learn important traffic rules</div></div></a>
      </div>`;
    $("#askBtn").addEventListener("click", () => DS.openChat());
    $("#how").addEventListener("click", () => DS.showFormulas());
  };

  /* ---------- Simulator menu ---------- */
  DS.screens.simulator = async function (_, token) {
    const p = await DS.loadProgress("sim");
    if (DS.stale(token)) return;
    DS.app.innerHTML = `<h2>Simulator</h2><p class="muted">Choose a scenario to practice. Each round has ${p.config.roundSize} questions with a ${p.config.questionSeconds}-second timer. Adaptive Practice picks more questions from the topics you find hard.</p>
      <div class="grid cols2 mod-grid">${MODULES.map((m) => {
        const s = p.scores[m.id], weak = p.topics[m.id].filter((w) => w.acc < 0.7).slice(0, 2);
        return `<div class="card mod-card" data-id="${m.id}" tabindex="0" role="button" aria-label="Start ${esc(m.name)}">
          <div class="mod-img"><img src="img/${m.img}" alt="" loading="lazy"></div>
          <div class="mod-body"><h3>${esc(m.name)}</h3><div class="muted">${esc(m.blurb)}</div>
          <div class="focus">${s ? '<span class="pill ok">Best ' + s.best + "%</span>" : '<span class="pill off">No score yet</span>'}
          ${weak.length ? '<span class="pill ai">Focus: ' + weak.map((w) => esc(w.name)).join(", ") + "</span>" : '<span class="pill ai">Adaptive Practice</span>'}</div></div></div>`;
      }).join("")}</div>`;
    $$(".mod-card").forEach((c) => {
      c.addEventListener("click", () => go("sim/" + c.dataset.id));
      c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go("sim/" + c.dataset.id); } });
    });
  };

  /* ---------- Road Signs ---------- */
  DS.screens.signs = async function () {
    const cats = ["Warning", "Regulatory", "Pedestrian", "Road Obstacle"];
    let cat = "Warning", q = "";
    DS.app.innerHTML = `<h2>Road Signs</h2><p class="muted">Learn Philippine road signs.</p>
      <div class="searchbox">${ic("search")}<input class="search" id="q" placeholder="Search signs..." aria-label="Search signs"></div>
      <div class="chips" id="chips">${cats.map((c) => `<button class="chip ${c === cat ? "active" : ""}" data-c="${c}">${c}</button>`).join("")}</div>
      <div class="grid cols3" id="grid"></div>`;
    const draw = () => {
      const t = q.trim().toLowerCase();
      const list = DRIVE_DATA.signs.filter((s) => (t ? (s.title + " " + s.desc).toLowerCase().includes(t) : s.cat === cat));
      $("#grid").innerHTML = list.length ? list.map((s) => `<div class="card sign-card"><img src="img/${s.img}" alt="${esc(s.title)}" loading="lazy"><b>${esc(s.title)}</b><small>${esc(s.desc)}</small><button class="link-btn" data-i="${DRIVE_DATA.signs.indexOf(s)}">${ic("sparkles")} Ask AI</button></div>`).join("") : '<p class="muted">No signs found.</p>';
      $$("#grid .link-btn").forEach((b) => b.addEventListener("click", () => DS.openChat("What does the " + DRIVE_DATA.signs[b.dataset.i].title + " sign mean and what should a driver do?", true)));
    };
    $("#q").addEventListener("input", (e) => { q = e.target.value; draw(); });
    $$("#chips .chip").forEach((b) => b.addEventListener("click", () => {
      cat = b.dataset.c; q = ""; $("#q").value = "";
      $$("#chips .chip").forEach((x) => x.classList.toggle("active", x === b)); draw();
    }));
    draw();
  };

  /* ---------- Traffic Rules ---------- */
  DS.screens.rules = async function (id) {
    if (!id) {
      DS.app.innerHTML = `<h2>Traffic Rules</h2><p class="muted">Learn important traffic rules.</p>
        <div class="grid cols2">${DRIVE_DATA.rules.map((r) => `<a class="card menu-card" href="#/rules/${r.id}"><div class="menu-ico bg-purple">${ic("book")}</div><div><h3>${esc(r.title)}</h3><div class="muted">${esc(r.sub)}</div><span class="pill">${esc(r.count)}</span></div></a>`).join("")}</div>`;
      return;
    }
    const r = DRIVE_DATA.rules.find((x) => x.id === id);
    if (!r) return go("rules");
    DS.app.innerHTML = `<div class="round-head"><button class="back" id="b" aria-label="Back">${ic("back")}</button><h2>${esc(r.title)}</h2></div>
      <p class="muted">${esc(r.sub)} <span class="pill">${esc(r.count)}</span></p>
      ${r.items.map((it) => `<div class="card rule-item"><div class="rule-no">${esc(it.n)}</div><div><h3>${esc(it.title)}</h3><div>${esc(it.text)}</div></div></div>`).join("")}`;
    $("#b").addEventListener("click", () => go("rules"));
  };

  /* ---------- FAQ (also available before logging in) ---------- */
  DS.screens.faq = async function () {
    const loggedIn = Boolean(state.user);
    DS.app.innerHTML = `<div class="round-head"><button class="back" id="b" aria-label="Back">${ic("back")}</button><h2>Frequently Asked Questions</h2></div>
      <p class="muted">Quick answers about accounts, the simulator, the AI features, and using the app.</p>
      <div class="searchbox">${ic("search")}<input class="search" id="q" placeholder="Search the FAQ..." aria-label="Search the FAQ"></div>
      <div id="faqList"></div>
      <div class="card help-card"><h3>Still need help?</h3><p class="muted">Read the full guide${loggedIn ? " or ask the AI assistant" : ""}.</p>
        <div class="row"><button class="btn-secondary" id="guide" type="button">${ic("book")} How to Use</button>${loggedIn ? `<button class="btn-secondary" id="askAi" type="button">${ic("sparkles")} Ask DriveSmart</button>` : ""}</div></div>`;
    const draw = () => {
      const t = $("#q").value.trim().toLowerCase();
      const groups = FAQ.map((g) => ({ cat: g.cat, items: g.items.filter((i) => !t || (i.q + " " + i.a).toLowerCase().includes(t)) })).filter((g) => g.items.length);
      $("#faqList").innerHTML = groups.length ? groups.map((g) => `<h3 class="faq-cat">${esc(g.cat)}</h3>` + g.items.map((i) =>
        `<details class="faq-item" ${t ? "open" : ""}><summary>${esc(i.q)}</summary><div class="faq-a">${esc(i.a)}</div></details>`).join("")).join("") : '<p class="muted">No questions match your search.</p>';
    };
    $("#q").addEventListener("input", draw); draw();
    $("#b").addEventListener("click", () => go(loggedIn ? "home" : "login"));
    $("#guide").addEventListener("click", () => DS.showInfo(INFO_CONTENT.how));
    const ask = $("#askAi"); if (ask) ask.addEventListener("click", () => DS.openChat());
  };

  /* ---------- Settings ---------- */
  async function phoneGuide() {
    DS.showModal("Share the app", '<div class="info-text">Loading...</div>');
    let html = "";
    try {
      const info = await api("GET", "/api/server-info");
      const here = location.hostname === "localhost" || location.hostname === "127.0.0.1";
      if (info.online) {
        const u = info.urls[0];
        html += `<p>Share DriveSmart PH with anyone. Scan the QR code or type the link below on any phone, tablet, or computer. All you need is an internet connection.</p>
          <div class="qr-item"><div class="qr">${u.qr}</div><div><span class="pill ok">App link</span><br><b class="addr">${esc(u.url)}</b></div></div>
          <p class="muted small">Tip: To open it like an app, use your browser menu and choose <b>Add to Home screen</b> or <b>Install app</b>.</p>
          <div class="row"><button class="btn-secondary" id="pgCopy" type="button">Copy link</button><button class="btn-primary" id="pgClose" type="button">Close</button></div>`;
        $("#modalBody").innerHTML = html;
        $("#pgClose").addEventListener("click", DS.closeModal);
        $("#pgCopy").addEventListener("click", () => DS.copyText(u.url, $("#pgCopy")));
        return;
      }
      html += '<p>Your phone cannot open <b>localhost</b> (that is the phone itself). Open the computer\'s network address instead. The phone and the computer must be on the <b>same Wi-Fi</b>.</p>';
      if (!here) html += '<p class="muted">You are already using a network address, so this page is open on a device that reached the server. Good.</p>';
      if (info.urls.length) {
        const first = info.urls[0], rest = info.urls.slice(1);
        html += `<div class="qr-item"><div class="qr">${first.qr}</div><div><span class="pill ok">${first.likely ? "Try this first" : "Address"}</span><br><b class="addr">${esc(first.url)}</b><br><small class="muted">${esc(first.name)}</small></div></div>`;
        if (rest.length) html += '<p class="muted small">Other addresses (use one only if the first does not work):</p>' + rest.map((u) => `<div class="qr-item"><div class="qr small">${u.qr}</div><div><b class="addr">${esc(u.url)}</b><br><small class="muted">${esc(u.name)}</small></div></div>`).join("");
      } else html += "<p><b>No network address was found.</b> Connect the computer to Wi-Fi, then restart the server.</p>";
    } catch (e) { html += "<p>" + esc(e.message) + "</p>"; }
    html += `<h4 style="margin:16px 0 6px">If the phone cannot open it</h4>
      <ol class="tips">
        <li>Make sure the server is still running (the black window from <b>npm start</b> must stay open).</li>
        <li>Check that the phone uses the <b>same Wi-Fi</b> as the computer, not mobile data.</li>
        <li><b>Windows Firewall:</b> in the project folder, right-click <b>allow-phone-access.bat</b> and choose <b>Run as administrator</b>. This is the most common fix.</li>
        <li>Type the address with <b>http://</b> at the front. If the browser says the site is not secure, choose to continue.</li>
        <li>Some school or public Wi-Fi blocks devices from seeing each other. Turn on your phone's <b>hotspot</b> and connect the computer to it, or use the Windows <b>Mobile hotspot</b>, then run <b>npm start</b> again and use the new address.</li>
        <li>Try another address from the list above. Computers with XAMPP, VirtualBox, or WSL have extra addresses that phones cannot use.</li>
      </ol>
      <p class="muted small"><b>For people on other networks:</b> a computer address like this only works on the same Wi-Fi. To let anyone open it from anywhere, the app has to be put online (hosting).</p>
      <p class="muted small">To open it like an app: in the phone browser menu, choose <b>Add to Home screen</b>. (A full app install needs HTTPS, so on a local network it is added as a shortcut.)</p>
      <div class="row"><button class="btn-primary" id="pgClose" type="button">Close</button></div>`;
    $("#modalBody").innerHTML = html;
    $("#pgClose").addEventListener("click", DS.closeModal);
  }

  DS.screens.settings = async function () {
    const u = state.user;
    DS.app.innerHTML = `<h2>Settings</h2>
      <div class="card"><div class="muted small-caps">ACCOUNT</div>
        <div class="list-row"><span><b>${esc(DS.fullName(u))}</b><br><small class="muted">@${esc(u.username)}</small></span><button class="btn-secondary" id="logout" type="button">${ic("logout")} Log Out</button></div></div>
      <div class="card" style="margin-top:14px"><div class="muted small-caps">PREFERENCES</div>
        <div class="list-row"><span>Sound</span><button class="switch ${DS.soundOn() ? "on" : ""}" id="snd" role="switch" aria-checked="${DS.soundOn()}" aria-label="Sound"></button></div>
        <div class="list-row"><span>AI online features</span><span class="pill ${state.aiOnline ? "ok" : "off"}">${state.aiOnline ? "Connected" : "Offline mode"}</span></div>
        <div class="list-row"><span>Share the app</span><button class="btn-secondary" id="phone" type="button">${ic("phone")} Show link and QR code</button></div>
        <div class="list-row" id="installRow" ${state.installPrompt ? "" : "hidden"}><span>Install DriveSmart PH as an app</span><button class="btn-secondary" id="install" type="button">${ic("download")} Install</button></div>
      </div>
      <div class="card" style="margin-top:14px"><div class="muted small-caps">ABOUT</div>
        <div class="list-row"><span>FAQ</span><button class="link-btn" id="faqView" type="button">View</button></div>
        ${[["how", "How to Use"], ["privacy", "Privacy Policy"], ["terms", "Terms of Service"], ["about", "About DriveSmart PH"]].map((x) => `<div class="list-row"><span>${x[1]}</span><button class="link-btn" data-k="${x[0]}" type="button">View</button></div>`).join("")}
      </div>`;
    $("#snd").addEventListener("click", (e) => {
      const on = !DS.soundOn(); DS.setSound(on);
      e.currentTarget.classList.toggle("on", on); e.currentTarget.setAttribute("aria-checked", String(on));
    });
    $("#logout").addEventListener("click", async () => { if (await DS.confirm({ title: "Log out?", message: "You can log in again anytime. Your progress is saved to your account.", ok: "Log Out" })) { DS.busy($("#logout"), "Logging out..."); DS.logout(); } });
    $("#phone").addEventListener("click", phoneGuide);
    const inst = $("#install");
    if (inst) inst.addEventListener("click", async () => {
      const ev = state.installPrompt; if (!ev) return;
      ev.prompt(); await ev.userChoice; state.installPrompt = null; $("#installRow").hidden = true;
    });
    $("#faqView").addEventListener("click", () => go("faq"));
    $$("[data-k]").forEach((b) => b.addEventListener("click", () => DS.showInfo(INFO_CONTENT[b.dataset.k])));
  };

  /* ---------- Profile ---------- */
  DS.screens.profile = async function (_, token) {
    const p = await DS.loadProgress("profile");
    if (DS.stale(token)) return;
    const u = state.user, r = p.readiness;
    DS.app.innerHTML = `
      <div class="profile-banner"><div class="avatar">${esc(u.firstName.charAt(0).toUpperCase())}</div><div><h2>${esc(DS.fullName(u))}</h2><div class="sub">@${esc(u.username)}</div></div><button class="btn-light" id="edit" type="button">Edit Profile</button></div>
      <div class="coach" style="margin-top:14px"><h3>${ic("sparkles")} Driver Readiness Level <button class="link-btn" id="how" type="button">${ic("info")} How is this computed?</button></h3>
        <div class="level big">${esc(r.level)}${r.t >= p.windows.minAnswers ? " &middot; " + r.pct + "%" : ""}</div>
        <div class="muted">${esc(r.hint)} (${r.t >= p.windows.minAnswers ? r.c + " correct out of your last " + r.t + " answers" : r.answered + " questions answered"})</div></div>
      <h3 style="margin-top:18px">Simulator Progress</h3>
      <div class="grid cols2">${MODULES.map((m) => {
        const s = p.scores[m.id], weak = p.topics[m.id].filter((w) => w.acc < 0.8).slice(0, 3);
        return `<div class="card"><div class="progress-row" style="margin-top:0"><div class="top"><span>${esc(m.name)}</span><span>${s ? "Best " + s.best + "%" : "No score yet"}</span></div>
          <div class="bar ${s ? DS.barClass(s.best) : ""}"><i style="width:${s ? s.best : 0}%"></i></div>
          <div class="muted small">${s ? s.attempts + " round(s) played" : "Not played yet"}</div></div>
          ${weak.length ? '<div class="muted small-caps">AI COACH: WEAK AREAS</div>' + weak.map(DS.weakRow).join("") : ""}</div>`;
      }).join("")}</div>
      <div class="row" style="margin-top:18px"><button class="btn-secondary" id="out" type="button">${ic("logout")} Log Out</button><button class="btn-danger" id="clear" type="button">Clear Data</button><button class="btn-danger" id="del" type="button">Delete Account</button></div>`;
    $("#edit").addEventListener("click", () => go("edit-profile"));
    $("#how").addEventListener("click", () => DS.showFormulas());
    $("#out").addEventListener("click", async () => { if (await DS.confirm({ title: "Log out?", message: "You can log in again anytime. Your progress is saved to your account.", ok: "Log Out" })) { DS.busy($("#out"), "Logging out..."); DS.logout(); } });
    $("#clear").addEventListener("click", async () => {
      if (!(await DS.confirm({ title: "Clear data?", message: "This deletes all your rounds, scores, and answers, so your Driver Readiness and AI Coach start over. Your account stays.", ok: "Clear Data", danger: true }))) return;
      const done = DS.busy($("#clear"), "Clearing..."); try { await api("DELETE", "/api/progress"); state.progress = null; state.results = {}; DS.toast("Your progress was cleared."); DS.screens.profile(null, DS.routeToken); } catch (e) { done(); DS.fail(e); }
    });
    $("#del").addEventListener("click", async () => {
      if (!(await DS.confirm({ title: "Delete account?", message: "This permanently deletes your account and everything linked to it. This cannot be undone.", ok: "Delete Account", danger: true }))) return;
      const done = DS.busy($("#del"), "Deleting..."); try { await api("DELETE", "/api/account"); state.user = null; DS.resetSession(); go("login"); DS.toast("Your account was deleted."); } catch (e) { done(); DS.fail(e); }
    });
  };
})();
