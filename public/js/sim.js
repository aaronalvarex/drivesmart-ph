/* DriveSmart PH - Simulator: scenes, the round (timer, Previous/Next), Result, and Review */
(function () {
  "use strict";
  const DS = window.DS;
  const { $, $$, esc, ic, state, api, go, modOf } = DS;

  /* ================= scenes (drawn with CSS, like the Android simulators) ================= */
  function sceneHTML(id, q) {
    const cat = q.cat;
    if (id === "traffic-light") {
      const color = cat.includes("RED") ? "r" : cat.includes("YELLOW") ? "y" : "g";
      const mode = cat.startsWith("FLASHING") ? "flash" : "on";
      return `<div class="scene" id="scene"><div class="road"></div><div class="walk"></div><i class="tr" style="left:30%"></i><i class="tr" style="left:50%;transform:scale(.8)"></i><div class="stopline" style="left:66%"></div>
        <img class="car" id="car" src="img/car1.png" style="left:3%" alt="">
        <div class="signal"><i class="lamp r ${color === "r" ? mode : ""}"></i><i class="lamp y ${color === "y" ? mode : ""}"></i><i class="lamp g ${color === "g" ? mode : ""}"></i></div></div>`;
    }
    if (id === "pedestrian") {
      const person = cat === "CLEAR_CROSSWALK" ? "" :
        '<img class="person" id="ped" src="img/person.png" style="left:calc(67.5% - 14px);bottom:calc(44% - 8px)" alt="Pedestrian">';
      const sign = '<svg viewBox="0 0 24 24" width="30" height="30"><rect x="4" y="4" width="16" height="16" rx="2" transform="rotate(45 12 12)" fill="#F5C400" stroke="#1F2937" stroke-width="1"/><circle cx="12.6" cy="7.6" r="1.5" fill="#1F2937"/><path d="M12.4 9.6 L11.2 13 M12.4 9.6 L14.2 12.4 M11.2 13 L9.6 16.4 M11.2 13 L13.2 15 L13.6 17.4 M12.4 9.6 L10.4 11.6" stroke="#1F2937" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      return `<div class="scene" id="scene"><div class="road"></div><div class="walk"></div><i class="tr" style="left:12%"></i><div class="ped-sign" style="left:54%">${sign}</div><i class="tr" style="left:88%;transform:scale(.85)"></i><div class="crosswalk" style="left:60%"></div>
        <img class="car" id="car" src="img/car1.png" style="left:3%" alt="">${person}</div>`;
    }
    if (id === "right-of-way") return rowScene(q);
    return laneScene(q);
  }

  /* ---------- Right-of-Way: a top-down intersection that follows what the question says ---------- */
  const SIGN_STOP = '<svg viewBox="0 0 24 24" width="28" height="28"><polygon points="7,1 17,1 23,7 23,17 17,23 7,23 1,17 1,7" fill="#D92D20" stroke="#fff" stroke-width="1.6"/><text x="12" y="14.6" font-size="6.4" font-weight="800" fill="#fff" text-anchor="middle" font-family="Plus Jakarta Sans,Segoe UI,sans-serif">STOP</text></svg>';
  function rowScene(q) {
    const t = q.text.toLowerCase(), cat = q.cat;
    const veh = (id, dx, dy, rot, src, blink) => '<div class="rv"' + (id ? ' id="' + id + '"' : "") + ' style="left:calc(50% + ' + dx + 'px);top:calc(50% + ' + dy + 'px)"><div class="veh" style="rotate:' + rot + 'deg"><img src="img/' + src + '" alt="">' + (blink ? '<i class="bl l"></i><i class="bl r"></i>' : "") + "</div></div>";
    const at = (cls, dx, dy, html) => '<div class="' + cls + '" style="left:calc(50% + ' + dx + 'px);top:calc(50% + ' + dy + 'px)">' + html + "</div>";
    const FROM_RIGHT = [112, -23, -90], FROM_LEFT = [-112, 23, 90], FROM_TOP = [-23, -98, 180];
    const car = (id, d, src, blink) => veh(id, d[0], d[1], d[2], src || "top1.png", blink);
    let others = "", extra = "";
    if (cat === "PEDESTRIAN") {
      extra = at("ptd", -10, 54, "<b></b>") + at("ptd", 14, 54, "<b></b>");
    } else if (cat === "LEFT_TURN") {
      others = veh("otherCar", -12, -26, 138, "top1.png", true);
    } else if (cat === "VEHICLE_IN_INTERSECTION") {
      others = veh("otherCar", -23, -34, 180, "top1.png");
    } else if (cat === "FULL_STOP_REQUIRED") {
      extra = t.includes("stop sign") ? at("sgn", 68, 82, SIGN_STOP) : "";
      others = car("otherCar", FROM_RIGHT) + car(null, FROM_LEFT);
    } else if (cat === "WAIT_FOR_GAP") {
      others = car("otherCar", FROM_RIGHT) + veh(null, 168, -23, -90, "top1.png") + car(null, FROM_LEFT);
    } else if (cat === "ENTER_HIGHWAY" || t.includes("on your right")) {
      others = car("otherCar", cat === "ENTER_HIGHWAY" ? [150, -23, -90] : FROM_RIGHT);
    } else if (t.includes("on your left") || t.includes("side street")) {
      others = car("otherCar", FROM_LEFT);
    } else {
      others = car("otherCar", [-23, -104, 180]);
    }
    const trees = [[9, 16], [90, 20], [10, 206], [89, 214], [24, 24], [75, 240]].map((p) => '<i class="tree" style="left:' + p[0] + '%;top:' + p[1] + 'px"></i>').join("");
    return '<div class="scene sc-row" id="scene">' + trees +
      '<i class="rw-h"></i><i class="rw-v"></i><i class="rh"></i><i class="rv-r"></i>' +
      '<i class="cw cw-b"></i><i class="cw cw-t"></i><i class="cw cw-l"></i><i class="cw cw-r"></i>' +
      '<i class="yl yl-l"></i><i class="yl yl-r"></i><i class="yl yl-t"></i><i class="yl yl-b"></i>' +
      '<i class="sl sl-b"></i><i class="sl sl-t"></i>' + extra + others +
      veh("car", 23, 96, 0, "top2.png") + "</div>";
  }

  /* ---------- Lane Use: a three-lane road. The extra details come from the question text ---------- */
  function laneScene(q) {
    const t = q.text.toLowerCase(), cat = q.cat;
    const L = 22, M = 50, R = 78;                     // lane centers, in %
    const v = (q.id || 0) % 3;                        // other cars come in white, blue or green
    const look = v === 0 ? ["top1.png", ""] : v === 1 ? ["top2.png", "filter:hue-rotate(205deg);"] : ["top2.png", "filter:hue-rotate(115deg) saturate(1.3) brightness(1.1);"];
    const car = (x, y, rot, id) => '<img class="topcar oth" ' + (id ? 'id="' + id + '" ' : "") + 'src="img/' + look[0] + '" style="left:' + x + "%;" + y + ";" + look[1] + "rotate:" + (rot || 0) + 'deg" alt="">';
    const express = cat === "EXPRESSWAY" || t.includes("expressway");
    // Top-down bus and truck (drawn in SVG, so no new image files are needed)
    const bigVeh = (kind, x, y) => '<svg class="topbig" style="left:' + x + "%;top:" + y + '" viewBox="0 0 46 ' + (kind === "bus" ? 138 : 150) + '" aria-hidden="true">' + (kind === "bus"
      ? '<rect x="3" y="2" width="40" height="134" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/><rect x="6" y="8" width="34" height="18" rx="4" fill="#334155"/><rect x="3" y="30" width="40" height="3" fill="#1D4ED8"/><rect x="10" y="40" width="26" height="20" rx="3" fill="#E2E8F0"/><rect x="10" y="68" width="26" height="20" rx="3" fill="#E2E8F0"/><rect x="10" y="96" width="26" height="20" rx="3" fill="#E2E8F0"/><rect x="8" y="128" width="9" height="4" rx="1" fill="#DC2626"/><rect x="29" y="128" width="9" height="4" rx="1" fill="#DC2626"/>'
      : '<rect x="4" y="2" width="38" height="36" rx="7" fill="#1D4ED8"/><rect x="8" y="6" width="30" height="12" rx="3" fill="#BFDBFE"/><rect x="2" y="42" width="42" height="106" rx="4" fill="#F1F5F9" stroke="#CBD5E1"/><rect x="2" y="42" width="42" height="5" fill="#94A3B8"/><rect x="7" y="143" width="10" height="4" rx="1" fill="#DC2626"/><rect x="29" y="143" width="10" height="4" rx="1" fill="#DC2626"/>') + "</svg>";
    let extra = "", div1 = "dash", div2 = "dash", median = express;
    if (express) extra += bigVeh((q.id || 0) % 2 ? "truck" : "bus", R, "12%");
    if (t.includes("from behind")) extra = car(L, "bottom:-30px");
    else if (t.includes("beside you") || t.includes("occupied")) extra = car(L, "bottom:16%");
    else if (t.includes("oncoming") || t.includes("two-way")) { extra = car(L, "top:6px", 180); div1 = "yellow"; }
    else if (t.includes("overtak") || t.includes("slow-moving") || t.includes("pass")) extra += car(M, express ? "top:12%" : "top:4%", 0, "aheadCar");
    if (t.includes("solid line")) { div1 = "solid"; div2 = "solid"; }
    if (t.includes("lane is ending")) {
      const right = t.includes("right is clear");
      extra += '<div class="lane-end" style="left:' + (right ? 36 : 36) + '%;width:28%"><i></i><i></i><i></i></div>';
    }
    const arrow = (dir) => '<svg class="road-arrow" style="left:' + (dir === "r" ? R : L) + '%" viewBox="0 0 24 40"><path d="M12 2 L22 16 H15 V38 H9 V16 H2 Z" fill="#fff" opacity=".92" transform="' + (dir === "r" ? "rotate(40 12 22)" : "rotate(-40 12 22)") + '"/></svg>';
    if (t.includes("right turn")) extra += arrow("r");
    else if (t.includes("left turn") && !t.includes("proper lane is on your left")) extra += arrow("l");
    else if (t.includes("left turn")) extra += arrow("l");
    return '<div class="scene sc-lanes" id="scene"' + (median ? ' style="background:linear-gradient(90deg,#C3CAD5 0 6.4%,#7B8494 6.4% 8%,#86C47A 8%)"' : "") + '><i class="ln-road"></i>' +
      '<i class="ln-edge" style="left:8%"></i><i class="ln-edge" style="left:calc(92% - 4px)"></i>' +
      '<i class="lane-line ' + div1 + '" style="left:36%"></i><i class="lane-line ' + div2 + '" style="left:64%"></i>' +
      extra + '<img class="topcar" id="car" src="img/top2.png" style="left:50%" alt="">' +
      (express ? '<div class="gantry"><i class="gp l"></i><i class="gp r"></i><div class="gbar">EXPRESSWAY</div><b style="left:22%">&#9660;</b><b style="left:50%">&#9660;</b><b style="left:78%">&#9660;</b></div>' : "") + "</div>";
  }

  function animateRightOfWay(choice, cat) {
    const car = $("#car"), other = $("#otherCar");
    const move = (el, x, y, ms) => { if (!el) return; el.style.transition = "transform " + ms + "ms ease-in-out"; el.style.transform = "translate(" + x + "px," + y + "px)"; };
    if (choice === "GO") return move(car, 0, -180, 1000);
    if (choice === "YIELD") {
      const m = { VEHICLE_RIGHT: [-180, 0], VEHICLE_IN_INTERSECTION: [0, 180], LEFT_TURN: [96, 56], ENTER_HIGHWAY: [-190, 0] }[cat];
      if (m) move(other, m[0], m[1], 900);
    }
  }
  function pedAnim(el, fromY, fromA, toY, toA, ms) {
    el.style.transition = "none"; el.style.transform = "translateY(" + fromY + "px)"; el.style.opacity = fromA;
    if (toY === null) return;
    void el.offsetWidth;
    el.style.transition = "transform " + ms + "ms ease-in-out, opacity " + ms + "ms ease-in-out";
    el.style.transform = "translateY(" + toY + "px)"; el.style.opacity = toA;
  }
  function setupPedestrian(cat, instant) {
    const p = $("#ped");
    if (!p) return;
    const end = { PEDESTRIAN_CROSSING: [70, 1], PEDESTRIAN_APPROACHING: [25, 1], CROSSWALK_CAUTION: [70, 0] }[cat];
    if (!end) return;
    if (instant) return pedAnim(p, end[0], end[1], null);
    if (cat === "PEDESTRIAN_CROSSING") pedAnim(p, 0, 1, 70, 1, 2800);
    else if (cat === "PEDESTRIAN_APPROACHING") pedAnim(p, 0, 1, 25, 1, 1800);
    else pedAnim(p, 50, 0.5, 70, 0, 1200);
  }
  /* The car only moves for a correct answer (so a wrong answer never hints at the right one).
     Right-of-Way moves by the choice, like the Android app. */
  // Overtaking: pull out to the left lane, speed past the slower vehicle, then return to the lane
  function passVehicle(car, ahead) {
    const later = (fn, ms) => setTimeout(() => { if (document.body.contains(car)) fn(); }, ms);
    car.style.transition = "left 1s ease-in-out, transform 1.6s ease-in-out";
    car.style.left = "22%";                                              // 1) move out to the passing lane
    later(() => {                                                        // 2) accelerate: the slow car falls behind
      ahead.style.transition = "transform 2s ease-in";
      ahead.style.transform = "translateY(320px)";
      car.style.transform = "translateY(-34px)";
    }, 1000);
    later(() => { car.style.left = "50%"; car.style.transform = "none"; }, 3100);   // 3) return to the lane after passing
  }
  function animateScene(moduleId, cat, choice, correct) {
    if (moduleId === "right-of-way") return animateRightOfWay(choice, cat);
    const car = $("#car");
    if (!car || !correct) return;
    if (moduleId === "lane-use") {
      const ahead = $("#aheadCar");
      if (ahead && choice === "CHANGE LEFT") return passVehicle(car, ahead);
      car.style.left = choice === "CHANGE LEFT" ? "22%" : choice === "CHANGE RIGHT" ? "78%" : "50%"; return;
    }
    const stopAt = moduleId === "pedestrian" ? "30%" : "42%";
    const t = { "GO": ["110%", 1.6], "SLOW DOWN": ["52%", 3], "GO WITH CAUTION": ["72%", 3.2], "STOP": [stopAt, 1.2], "YIELD": ["52%", 3], "WAIT": [stopAt, 1.2] }[choice] || [stopAt, 1.2];
    car.style.transitionDuration = t[1] + "s";
    requestAnimationFrame(() => { car.style.left = t[0]; });
  }

  /* ================= the timer ================= */
  // Every question has its own 20 seconds: r.rem[i] is the time left for question i
  const remainingNow = (r) => (r.tick ? Math.max(0, r.rem[r.active] - (Date.now() - r.last)) : r.rem[r.active]);
  DS.stopTimer = function () {
    const r = state.round;
    if (!r || !r.tick) return;
    clearInterval(r.tick); r.tick = null;
    r.rem[r.active] = Math.max(0, r.rem[r.active] - (Date.now() - r.last));
  };
  function startTimer() {
    const r = state.round;
    if (!r || r.tick || r.view !== r.active || r.active >= r.total) return;
    r.last = Date.now(); r.tick = setInterval(tickTimer, 100); tickTimer();
  }
  function tickTimer() {
    const r = state.round;
    if (!r) return;
    const left = remainingNow(r), bar = $("#timerBar"), txt = $("#timerText"), box = $("#timer");
    if (bar) bar.style.width = (left / (r.seconds * 1000)) * 100 + "%";
    if (txt) txt.textContent = Math.ceil(left / 1000) + "s";
    if (box) box.classList.toggle("warn", left <= 5000);
    if (left <= 0) { DS.stopTimer(); r.rem[r.active] = 0; submitAnswer(null, true); }
  }

  /* ================= round ================= */
  DS.screens.sim = async function (moduleId, token) {
    if (!modOf(moduleId)) return go("simulator");
    DS.stopTimer();
    DS.loading("Preparing your round...");
    const data = await api("POST", "/api/quiz/start", { module: moduleId });
    if (DS.stale(token)) return;
    state.round = { id: data.roundId, module: moduleId, total: data.total, seconds: data.seconds, qs: data.questions, res: [], active: 0, view: 0, rem: Array(data.total).fill(data.seconds * 1000), tick: null, last: 0, busy: false };
    renderRound();
  };

  const letter = (k) => String.fromCharCode(65 + k);
  const scoreOf = (r) => r.res.filter((x) => x && x.correct).length;
  const answeredCount = (r) => r.res.filter(Boolean).length;

  function optionsHTML(r) {
    const q = r.qs[r.view], res = r.res[r.view], live = r.view === r.active && !res && !r.busy;
    return q.options.map((o, k) => {
      let cls = "ans";
      if (res && res.chosen === o) cls += res.correct ? " correct" : " wrong";
      else if (res) cls += " dim";
      return `<button class="${cls}" data-a="${esc(o)}" ${live ? "" : "disabled"}><span class="key">${letter(k)}</span><span>${esc(o)}</span></button>`;
    }).join("");
  }
  function feedbackHTML(r) {
    const res = r.res[r.view];
    if (!res) return "";
    if (res.timedOut) return `<div class="feedback bad"><b>${ic("clock")} Time's up. Incorrect.</b></div>`;
    return res.correct ? `<div class="feedback good"><b>${ic("check")} Correct!</b></div>` : `<div class="feedback bad"><b>${ic("x")} Incorrect.</b></div>`;
  }
  function qnavHTML(r) {
    return r.qs.map((q, i) => {
      const res = r.res[i];
      const cls = "qdot" + (i === r.view ? " cur" : "") + (res ? (res.correct ? " ok" : " no") : i === r.active ? " open" : " lock");
      const label = "Question " + (i + 1) + (res ? (res.correct ? ", correct" : ", incorrect") : i === r.active ? ", current" : ", locked");
      return `<button type="button" class="${cls}" data-i="${i}" ${i > r.active || i >= r.total ? "disabled" : ""} aria-label="${label}">${i + 1}</button>`;
    }).join("");
  }
  function navHTML(r) {
    const answered = Boolean(r.res[r.view]);
    const last = r.view === r.total - 1;
    const nextLabel = answered && last ? "See Result" : "Next";
    return `<button class="btn-secondary" id="prevBtn" type="button" ${r.view === 0 ? "disabled" : ""}>${ic("back")} Previous</button>
      <span class="nav-hint">${answered ? "" : "Choose an answer to continue"}</span>
      <button class="btn-primary" id="nextBtn" type="button" ${answered ? "" : "disabled"}>${nextLabel} ${last && answered ? ic("check") : ic("next")}</button>`;
  }
  const timerHTML = () => '<div class="timer" id="timer"><div class="timer-bar"><i id="timerBar"></i></div><span id="timerText"></span></div>';

  function renderRound() {
    const r = state.round, i = r.view, q = r.qs[i], res = r.res[i], live = i === r.active && !res;
    DS.app.innerHTML = `
      <div class="round-head"><button class="back" id="backBtn" aria-label="Leave this round">${ic("back")}</button><h2>${esc(modOf(r.module).name)}</h2><span class="score-chip" id="score">Score: ${scoreOf(r)}</span></div>
      <div class="round-meta"><span class="muted">Scenario ${i + 1} of ${r.total}</span><div id="timerWrap">${live ? timerHTML() : '<span class="pill off">Answered</span>'}</div></div>
      <div class="progress"><i id="prog" style="width:${(answeredCount(r) / r.total) * 100}%"></i></div>
      <div class="qnav" id="qnav" aria-label="Questions">${qnavHTML(r)}</div>
      ${sceneHTML(r.module, q)}
      <div class="question">${esc(q.text)}</div>
      <div class="actions-label">${res ? "YOUR ANSWER" : "CHOOSE YOUR ACTION"}</div>
      <div class="answers" id="opts">${optionsHTML(r)}</div>
      <div id="fb" aria-live="polite">${feedbackHTML(r)}</div>
      <div class="round-nav" id="rnav">${navHTML(r)}</div>`;
    $("#backBtn").addEventListener("click", leaveRound);
    $("#qnav").addEventListener("click", (e) => { const b = e.target.closest(".qdot"); if (b && !b.disabled) goView(Number(b.dataset.i)); });
    $("#opts").addEventListener("click", (e) => { const b = e.target.closest(".ans"); if (b && !b.disabled) submitAnswer(b.dataset.a, false); });
    $("#rnav").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.id === "prevBtn") goView(r.view - 1); else if (b.id === "nextBtn") nextQuestion();
    });
    if (r.module === "pedestrian") setupPedestrian(q.cat, !live);
    if (live) { tickTimer(); startTimer(); }
  }

  function goView(i) {
    const r = state.round;
    if (!r || i < 0 || i > r.active || i >= r.total) return;
    DS.stopTimer(); r.view = i; renderRound();
  }
  async function nextQuestion() {
    const r = state.round;
    if (!r.res[r.view]) return;
    if (r.view === r.total - 1 && answeredCount(r) === r.total) return finishRound();
    goView(r.view + 1);
  }
  async function leaveRound() {
    const ok = await DS.confirm({ title: "Leave this round?", message: "Are you sure you want to go back? Your current round will not be saved.", ok: "Go back", cancel: "Stay" });
    if (ok) { DS.stopTimer(); state.round = null; go("simulator"); }
  }

  async function submitAnswer(choice, timedOut) {
    const r = state.round;
    if (!r || r.busy || r.view !== r.active || r.res[r.active]) return;
    const pos = r.active; r.busy = true; DS.stopTimer();
    const timeMs = timedOut ? r.seconds * 1000 : Math.round(r.seconds * 1000 - r.rem[pos]);
    $$("#opts .ans").forEach((b) => { b.disabled = true; });
    const spinTimer = setTimeout(() => { const b = $$("#opts .ans").find((x) => x.dataset.a === choice); if (b && r.busy) b.insertAdjacentHTML("beforeend", '<span class="btn-spin ans-spin" aria-hidden="true"></span>'); }, 250);
    try {
      const out = await api("POST", "/api/quiz/" + r.id + "/answer", { position: pos, choice, timedOut, timeMs });
      clearTimeout(spinTimer); r.busy = false;
      if (state.round !== r) return;
      r.res[pos] = { chosen: choice, correct: out.correct, timedOut };
      r.active = pos + 1;
      if (out.correct) DS.playCorrect(); else DS.playWrong();
      if (r.view !== pos || !$("#opts")) return;
      $("#timerWrap").innerHTML = '<span class="pill off">Answered</span>';
      $("#opts").innerHTML = optionsHTML(r); $("#fb").innerHTML = feedbackHTML(r);
      $("#qnav").innerHTML = qnavHTML(r); $("#rnav").innerHTML = navHTML(r);
      $("#score").textContent = "Score: " + scoreOf(r); $("#prog").style.width = (answeredCount(r) / r.total) * 100 + "%";
      $(".actions-label").textContent = "YOUR ANSWER";
      animateScene(r.module, r.qs[pos].cat, choice, out.correct);
    } catch (err) {
      clearTimeout(spinTimer); r.busy = false;
      if (state.round === r && err.status !== 401) { DS.toast(err.message); if ($("#opts")) { $("#opts").innerHTML = optionsHTML(r); startTimer(); } }
      else DS.fail(err);
    }
  }

  async function finishRound() {
    const r = state.round;
    DS.loading("Calculating your result...");
    try {
      const out = await api("POST", "/api/quiz/" + r.id + "/finish");
      state.results[out.roundId] = out; state.progress = null; state.round = null;
      go("result/" + out.roundId);
    } catch (err) { DS.fail(err); if (state.round) renderRound(); }
  }

  /* ================= Result ================= */
  DS.screens.result = async function (id, token) {
    let L = state.results[id];
    if (!L) { DS.loading("Loading your result..."); L = await api("GET", "/api/quiz/" + id + "/summary"); state.results[id] = L; }
    if (DS.stale(token)) return;
    const m = modOf(L.module), c = L.coach, next = modOf(c.next.module), pct = L.percent;
    const title = pct >= 80 ? "Excellent!" : pct >= 60 ? "Good Job!" : "Keep Practicing!";
    const msg = pct >= 80 ? "Great job! You have a good understanding of the traffic rules." : pct >= 60 ? "You did well, but there are still some rules you can review." : "Review the traffic rules and try the simulator again.";
    DS.app.innerHTML = `
      <div class="result-top"><div class="ring ${pct >= 80 ? "high" : pct >= 60 ? "mid" : "low"}"><svg viewBox="0 0 120 120"><circle class="ring-bg" cx="60" cy="60" r="52"/>${pct > 0 ? '<circle class="ring-fg" cx="60" cy="60" r="52" stroke-dasharray="' + (326.7 * pct / 100).toFixed(1) + ' 326.7"/>' : ""}</svg><div class="ring-txt"><b>${pct}%</b><span>${L.score}/${L.total}</span></div></div>
        <h1>${title}</h1><div class="muted">You completed the ${esc(m.name)} scenario.</div><p>${msg}</p></div>
      <div class="stats">
        <div class="card stat"><b>${L.score}/${L.total}</b>Score</div>
        <div class="card stat"><b>${pct}%</b>Accuracy</div>
        <div class="card stat"><b>${L.score}/${L.total}</b>Correct Answers</div>
        <div class="card stat"><b>${L.best}%</b>Best Score</div>
      </div>
      <div class="row center"><button class="btn-primary" id="review" type="button">${ic("list")} Review Answers</button></div>
      <div class="coach"><h3>${ic("sparkles")} AI Coach <button class="link-btn" id="how" type="button">${ic("info")} How is this computed?</button></h3><p>${esc(c.message)}</p>
        ${c.weak.length ? '<div class="muted small-caps">WEAK AREAS IN THIS MODULE (LAST ' + 10 + ' ANSWERS PER TOPIC)</div>' + c.weak.map(DS.weakRow).join("") : ""}
        <p class="no-mb"><b>Recommended next:</b> ${esc(next.name)}. ${esc(c.next.reason)}</p>
        <div class="row"><button class="btn-secondary" id="playNext" type="button">Try ${esc(next.name)}</button></div>
      </div>
      <div class="row"><button class="btn-primary" id="again" type="button">PLAY AGAIN</button><button class="btn-secondary" id="menu" type="button">BACK TO MENU</button></div>`;
    $("#review").addEventListener("click", () => go("review/" + id));
    $("#how").addEventListener("click", () => DS.showFormulas(L));
    $("#again").addEventListener("click", () => go("sim/" + L.module));
    $("#menu").addEventListener("click", () => go("home"));
    $("#playNext").addEventListener("click", () => go("sim/" + c.next.module));
  };

  /* ================= Review (correct answers + Explain why for every question) ================= */
  DS.screens.review = async function (id, token) {
    DS.loading("Loading your review...");
    const data = await api("GET", "/api/quiz/" + id + "/review");
    if (DS.stale(token)) return;
    const m = modOf(data.module);
    DS.app.innerHTML = `<div class="round-head"><button class="back" id="b" aria-label="Back to result">${ic("back")}</button><h2>Review: ${esc(m.name)}</h2><span class="score-chip">${data.score}/${data.total}</span></div>
      <p class="muted">Here are the correct answers. Click <b>Explain why (AI)</b> on any question, whether you were right or wrong.</p>
      ${data.items.map((it) => {
        const status = it.timedOut ? ["bad", "Time's up"] : it.correct ? ["ok", "Correct"] : ["bad", "Incorrect"];
        return `<div class="card review-item ${it.correct ? "is-ok" : "is-bad"}" data-pos="${it.position}">
          <div class="review-head"><span class="rno">${it.position + 1}</span><div class="rq">${esc(it.text)}</div><span class="pill ${status[0]}">${status[1]}</span></div>
          <div class="review-ans">
            <div><small>Your answer</small><b class="mine ${it.correct ? "ok" : "no"}">${it.chosen ? esc(it.chosen) : "No answer (time ran out)"}</b></div>
            <div><small>Correct answer</small><b class="right">${esc(it.answer)}</b></div>
          </div>
          <button class="btn-secondary explain" type="button">${ic("sparkles")} Explain why (AI)</button>
          <div class="explain-out"></div></div>`;
      }).join("")}
      <div class="row"><button class="btn-primary" id="back2" type="button">Back to Result</button><button class="btn-secondary" id="again" type="button">Play Again</button></div>`;
    $("#b").addEventListener("click", () => go("result/" + id));
    $("#back2").addEventListener("click", () => go("result/" + id));
    $("#again").addEventListener("click", () => go("sim/" + data.module));
    $$(".review-item .explain").forEach((btn) => btn.addEventListener("click", async () => {
      const item = btn.closest(".review-item"), out = $(".explain-out", item);
      const done = DS.busy(btn, "Explaining..."); out.innerHTML = '<div class="explain-box muted">Thinking<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span></div>';
      try {
        const res = await api("POST", "/api/quiz/" + id + "/explain", { position: Number(item.dataset.pos) });
        const box = document.createElement("div"), label = document.createElement("div"), text = document.createElement("div");
        box.className = "explain-box"; label.className = "pill " + (res.source === "ai" ? "ai" : "warn");
        label.textContent = res.source === "ai" ? "AI explanation" : "Offline explanation (AI not connected)";
        text.style.marginTop = "6px"; text.textContent = res.text;          // textContent: AI output is never inserted as HTML
        box.append(label, text); out.replaceChildren(box); done(); btn.disabled = true;
      } catch (err) { out.innerHTML = ""; done(); DS.fail(err); }
    }));
  };
})();
