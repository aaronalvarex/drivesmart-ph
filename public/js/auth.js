/* DriveSmart PH - Login, Sign-up, and Edit Profile screens */
(function () {
  "use strict";
  const { $, $$, esc, ic, state, api, go } = window.DS;
  const DS = window.DS;

  // Same rules as the server (the server checks again, so these only give quick feedback)
  const USERNAME_RE = /^[A-Za-z0-9_]{3,24}$/;
  const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ .'-]{1,29}$/;
  const clean = (s) => s.replace(/\s+/g, " ").trim();
  const LIMITS = { username: 24, name: 30, password: 72, answer: 60 };

  function passwordField(id, label, autocomplete) {
    return `<label for="${id}"><b>${label}</b></label>
      <div class="pw"><input id="${id}" type="password" maxlength="${LIMITS.password}" autocomplete="${autocomplete}" autocapitalize="none" spellcheck="false">
      <button type="button" class="pw-toggle" data-for="${id}" aria-label="Show password">${ic("eye")}</button></div>`;
  }
  function bindPasswordToggles(root) {
    $$(".pw-toggle", root).forEach((b) => b.addEventListener("click", () => {
      const input = $("#" + b.dataset.for), show = input.type === "password";
      input.type = show ? "text" : "password";
      b.innerHTML = ic(show ? "eyeoff" : "eye");
      b.setAttribute("aria-label", show ? "Hide password" : "Show password");
    }));
  }
  let qCache = null;
  async function securityQuestions() {          // the list comes from the server so there is only one copy
    if (!qCache) { try { qCache = (await api("GET", "/api/auth/security-questions")).questions; } catch (e) { qCache = []; } }
    return qCache;
  }
  const questionSelect = (id, questions, current) => `<select id="${id}"><option value="">Choose a question...</option>${questions.map((q) => `<option value="${esc(q)}" ${q === current ? "selected" : ""}>${esc(q)}</option>`).join("")}</select>`;
  const counter = (id, max) => `<span class="counter" id="${id}">0/${max}</span>`;
  function bindCounter(input, el, max) {
    const upd = () => { el.textContent = input.value.length + "/" + max; };
    input.addEventListener("input", upd); upd();
  }
  const setErr = (field, msg) => {
    const el = $('[data-err="' + field + '"]');
    if (el) el.textContent = msg || "";
    const input = $("#" + field);
    if (input) input.classList.toggle("invalid", Boolean(msg));
  };

  /* ---------- Login ---------- */
  DS.screens.login = async function () {
    DS.app.innerHTML = `<div class="auth">
      <img src="img/splash_logo.png" alt="DriveSmart PH" class="auth-logo">
      <h1>${DS.hasVisited() ? "Welcome back" : "Welcome"}</h1>
      <p class="muted">Log in to continue your road safety journey.</p>
      <form class="card form-card" id="loginForm" novalidate>
        <div class="label-row"><label for="username"><b>Username</b></label>${counter("uCount", LIMITS.username)}</div>
        <input id="username" maxlength="${LIMITS.username}" autocomplete="username" autocapitalize="none" spellcheck="false" aria-describedby="uHelp">
        <div class="help" id="uHelp">Up to ${LIMITS.username} characters (letters, numbers, and underscore).</div>
        ${passwordField("password", "Password", "current-password")}
        <div class="forgot-link"><a href="#/forgot">Forgot password?</a></div>
        <div class="form-error" id="formError" role="alert"></div>
        <button class="btn-primary w100" id="submit" type="submit">Log In</button>
        <p class="switch-auth">New here? <a href="#/signup">Create an account</a></p>
        <p class="switch-auth small"><a href="#/faq">Need help? Read the FAQ</a></p>
      </form></div>`;
    const form = $("#loginForm");
    bindCounter($("#username"), $("#uCount"), LIMITS.username);
    bindPasswordToggles(form);

    // Live lockout countdown (mm:ss). The lock is per username, so it only applies while that username is typed.
    let lock = null, timer = null;               // lock = { user, until }
    const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
    const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
    const renderLock = () => {
      const btn = $("#submit"), errEl = $("#formError");
      if (!btn || !errEl) { stopTimer(); return; }          // the page was changed
      const sameUser = lock && $("#username").value.trim().toLowerCase() === lock.user;
      const left = lock ? lock.until - Date.now() : 0;
      if (lock && left > 0 && sameUser) {
        btn.disabled = true;
        errEl.innerHTML = 'Too many wrong attempts. Please try again in <b class="countdown">' + fmt(left) + '</b>.';
        return;
      }
      if (lock && left <= 0) { lock = null; stopTimer(); errEl.textContent = ""; }
      if (!lock || !sameUser) { if (lock) errEl.textContent = ""; }
      btn.disabled = false;
    };
    const startLock = (user, seconds) => {
      lock = { user: user.toLowerCase(), until: Date.now() + seconds * 1000 };
      stopTimer(); renderLock(); timer = setInterval(renderLock, 1000);
    };
    $("#username").addEventListener("input", () => { if (lock) renderLock(); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = $("#username").value.trim(), password = $("#password").value;
      if (!username || !password) { $("#formError").textContent = "Please enter your username and password."; return; }
      const btn = $("#submit"); const done = DS.busy(btn, "Logging in..."); $("#formError").textContent = "";
      try {
        const out = await api("POST", "/api/auth/login", { username, password });
        stopTimer(); DS.resetSession(); DS.markVisited(); state.user = out.user; go("home");
      } catch (err) {
        done();
        if (err.status === 429 && err.retryAfter) { $("#password").value = ""; startLock(username, err.retryAfter); return; }
        $("#formError").textContent = err.message; btn.disabled = false; $("#password").select();
      }
    });
    $("#username").focus();
  };

  /* ---------- Sign-up ---------- */
  DS.screens.signup = async function () {
    const questions = await securityQuestions();
    DS.app.innerHTML = `<div class="auth">
      <img src="img/splash_logo.png" alt="DriveSmart PH" class="auth-logo">
      <h1>Create your account</h1>
      <p class="muted">Your progress is saved to your account, so you can use it on any device.</p>
      <form class="card form-card" id="signupForm" novalidate>
        <div class="row2">
          <div><div class="label-row"><label for="firstName"><b>First name</b></label>${counter("fCount", LIMITS.name)}</div>
            <input id="firstName" maxlength="${LIMITS.name}" autocomplete="given-name"><div class="field-err" data-err="firstName"></div></div>
          <div><div class="label-row"><label for="lastName"><b>Last name</b></label>${counter("lCount", LIMITS.name)}</div>
            <input id="lastName" maxlength="${LIMITS.name}" autocomplete="family-name"><div class="field-err" data-err="lastName"></div></div>
        </div>
        <div class="label-row"><label for="username"><b>Username</b></label>${counter("uCount", LIMITS.username)}</div>
        <input id="username" maxlength="${LIMITS.username}" autocomplete="username" autocapitalize="none" spellcheck="false">
        <div class="help">Up to ${LIMITS.username} characters. Letters, numbers, and underscore only.</div>
        <div class="field-err" data-err="username"></div>
        ${passwordField("password", "Password", "new-password")}
        <ul class="checks" id="pwChecks" aria-live="polite">
          <li data-rule="len">${ic("check")} At least 8 characters</li>
          <li data-rule="mix">${ic("check")} At least one letter and one number</li>
        </ul>
        <div class="field-err" data-err="password"></div>
        ${passwordField("confirmPassword", "Confirm password", "new-password")}
        <div class="field-err" data-err="confirmPassword"></div>
        <div class="group-title">Account recovery</div>
        <label for="securityQuestion"><b>Security question</b></label>
        ${questionSelect("securityQuestion", questions)}
        <div class="field-err" data-err="securityQuestion"></div>
        <div class="label-row"><label for="securityAnswer"><b>Your answer</b></label>${counter("aCount", LIMITS.answer)}</div>
        <input id="securityAnswer" maxlength="${LIMITS.answer}" autocomplete="off" spellcheck="false">
        <div class="help">Used to reset your password if you forget it. It is not case sensitive. Please remember it.</div>
        <div class="field-err" data-err="securityAnswer"></div>
        <label class="agree"><input type="checkbox" id="agree"><span>I agree to the <a href="#" id="lnkTerms">Terms of Service</a> and <a href="#" id="lnkPrivacy">Privacy Policy</a>.</span></label>
        <div class="form-error" id="formError" role="alert"></div>
        <button class="btn-primary w100" id="submit" type="submit" disabled>Create Account</button>
        <p class="switch-auth">Already have an account? <a href="#/login">Log in</a></p>
        <p class="switch-auth small"><a href="#/faq">Need help? Read the FAQ</a></p>
      </form></div>`;
    const form = $("#signupForm");
    const f = { first: $("#firstName"), last: $("#lastName"), user: $("#username"), pw: $("#password"), cpw: $("#confirmPassword"), sq: $("#securityQuestion"), sa: $("#securityAnswer"), agree: $("#agree"), btn: $("#submit") };
    bindCounter(f.first, $("#fCount"), LIMITS.name); bindCounter(f.last, $("#lCount"), LIMITS.name); bindCounter(f.user, $("#uCount"), LIMITS.username); bindCounter(f.sa, $("#aCount"), LIMITS.answer);
    bindPasswordToggles(form);

    // Messages from the server (for example "That username is already taken.") stay until the person edits that field
    const srv = {};                                   // field -> { msg, val }
    const srvInput = { firstName: f.first, lastName: f.last, username: f.user, confirmPassword: f.cpw, securityAnswer: f.sa };
    const problems = () => {
      const p = {};
      if (f.first.value && !NAME_RE.test(clean(f.first.value))) p.firstName = "Use 2 to 30 letters (spaces, hyphen, period, apostrophe allowed).";
      if (f.last.value && !NAME_RE.test(clean(f.last.value))) p.lastName = "Use 2 to 30 letters (spaces, hyphen, period, apostrophe allowed).";
      if (f.user.value && !USERNAME_RE.test(f.user.value.trim())) p.username = f.user.value.trim().length < 3 ? "Username must be at least 3 characters." : "Only letters, numbers, and underscore.";
      if (f.cpw.value && f.pw.value !== f.cpw.value) p.confirmPassword = "Passwords do not match.";
      if (f.sa.value && clean(f.sa.value).length < 2) p.securityAnswer = "Your answer must be at least 2 characters.";
      Object.keys(srv).forEach((k) => {
        if (srvInput[k] && srvInput[k].value.trim().toLowerCase() === srv[k].val) { if (!p[k]) p[k] = srv[k].msg; } else delete srv[k];
      });
      return p;
    };
    const complete = () => NAME_RE.test(clean(f.first.value)) && NAME_RE.test(clean(f.last.value)) && USERNAME_RE.test(f.user.value.trim()) &&
      f.pw.value.length >= 8 && /[A-Za-z]/.test(f.pw.value) && /[0-9]/.test(f.pw.value) && f.pw.value === f.cpw.value &&
      f.sq.value !== "" && clean(f.sa.value).length >= 2;
    const refresh = () => {
      const p = problems();
      ["firstName", "lastName", "username", "confirmPassword", "securityAnswer"].forEach((k) => setErr(k, p[k]));
      $('[data-rule="len"]').classList.toggle("ok", f.pw.value.length >= 8);
      $('[data-rule="mix"]').classList.toggle("ok", /[A-Za-z]/.test(f.pw.value) && /[0-9]/.test(f.pw.value));
      f.btn.disabled = !(complete() && f.agree.checked && !p.username);
    };
    [f.first, f.last, f.user, f.pw, f.cpw, f.sa, f.agree].forEach((el) => el.addEventListener("input", refresh));
    f.sq.addEventListener("change", refresh);
    f.agree.addEventListener("change", refresh);
    $("#lnkTerms").addEventListener("click", (e) => { e.preventDefault(); DS.showInfo(INFO_CONTENT.terms); });
    $("#lnkPrivacy").addEventListener("click", (e) => { e.preventDefault(); DS.showInfo(INFO_CONTENT.privacy); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (f.btn.disabled) return;
      const done = DS.busy(f.btn, "Creating account..."); $("#formError").textContent = "";
      try {
        const out = await api("POST", "/api/auth/signup", {
          firstName: clean(f.first.value), lastName: clean(f.last.value), username: f.user.value.trim(),
          password: f.pw.value, confirmPassword: f.cpw.value, securityQuestion: f.sq.value, securityAnswer: clean(f.sa.value), agree: f.agree.checked
        });
        DS.resetSession(); DS.markVisited(); state.user = out.user; go("home");
      } catch (err) {
        done();
        if (err.errors) Object.entries(err.errors).forEach(([k, v]) => {
          setErr(k, v);
          if (srvInput[k]) srv[k] = { msg: v, val: srvInput[k].value.trim().toLowerCase() };
        });
        $("#formError").textContent = err.errors ? "" : err.message;
        refresh();
      }
    });
    f.first.focus();
  };

  /* ---------- Forgot Password ---------- */
  DS.screens.forgot = async function () {
    let username = "";
    const shell = (inner) => `<div class="auth"><img src="img/splash_logo.png" alt="DriveSmart PH" class="auth-logo"><h1>Forgot your password?</h1>${inner}</div>`;

    function step1() {
      DS.app.innerHTML = shell(`<p class="muted">No problem. Enter your username, answer your security question, then choose a new password.</p>
        <form class="card form-card" id="f1" novalidate>
          <div class="steps"><span class="on">1. Username</span><span>2. Security question</span><span>3. New password</span></div>
          <div class="label-row"><label for="username"><b>Username</b></label>${counter("uCount", LIMITS.username)}</div>
          <input id="username" maxlength="${LIMITS.username}" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(username)}">
          <div class="form-error" id="formError" role="alert"></div>
          <button class="btn-primary w100" id="next" type="submit">Next</button>
          <p class="switch-auth"><a href="#/login">Back to Log In</a></p>
        </form>`);
      bindCounter($("#username"), $("#uCount"), LIMITS.username);
      $("#f1").addEventListener("submit", async (e) => {
        e.preventDefault();
        const v = $("#username").value.trim();
        if (!v) { $("#formError").textContent = "Please enter your username."; return; }
        const done = DS.busy($("#next"), "Please wait..."); $("#formError").textContent = "";
        try { const out = await api("POST", "/api/auth/forgot/question", { username: v }); username = v; step2(out.question); }
        catch (err) { done(); $("#formError").textContent = err.message; }
      });
      $("#username").focus();
    }

    function step2(question) {
      DS.app.innerHTML = shell(`<p class="muted">Answer your security question to confirm it is you.</p>
        <form class="card form-card" id="f2" novalidate>
          <div class="steps"><span class="done">1. Username</span><span class="on">2. Security question</span><span class="on">3. New password</span></div>
          <div class="qbox"><small>Security question for <b>@${esc(username)}</b></small><div>${esc(question)}</div></div>
          <div class="label-row"><label for="answer"><b>Your answer</b></label>${counter("aCount", LIMITS.answer)}</div>
          <input id="answer" maxlength="${LIMITS.answer}" autocomplete="off" spellcheck="false">
          <div class="help">Not case sensitive.</div>
          ${passwordField("newPassword", "New password", "new-password")}
          <ul class="checks" id="pwChecks" aria-live="polite">
            <li data-rule="len">${ic("check")} At least 8 characters</li>
            <li data-rule="mix">${ic("check")} At least one letter and one number</li>
          </ul>
          <div class="field-err" data-err="newPassword"></div>
          ${passwordField("confirmPassword", "Confirm new password", "new-password")}
          <div class="field-err" data-err="confirmPassword"></div>
          <div class="form-error" id="formError" role="alert"></div>
          <button class="btn-primary w100" id="reset" type="submit" disabled>Reset Password</button>
          <p class="switch-auth"><a href="#/forgot" id="again">Use a different username</a> &middot; <a href="#/login">Back to Log In</a></p>
        </form>`);
      const f = $("#f2"), ans = $("#answer"), pw = $("#newPassword"), cpw = $("#confirmPassword"), btn = $("#reset");
      bindCounter(ans, $("#aCount"), LIMITS.answer); bindPasswordToggles(f);
      const refresh = () => {
        $('[data-rule="len"]').classList.toggle("ok", pw.value.length >= 8);
        $('[data-rule="mix"]').classList.toggle("ok", /[A-Za-z]/.test(pw.value) && /[0-9]/.test(pw.value));
        setErr("confirmPassword", cpw.value && pw.value !== cpw.value ? "Passwords do not match." : "");
        btn.disabled = !(clean(ans.value).length >= 1 && pw.value.length >= 8 && /[A-Za-z]/.test(pw.value) && /[0-9]/.test(pw.value) && pw.value === cpw.value);
      };
      [ans, pw, cpw].forEach((el) => el.addEventListener("input", refresh));
      $("#again").addEventListener("click", (e) => { e.preventDefault(); step1(); });
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (btn.disabled) return;
        const finish = DS.busy(btn, "Resetting password..."); $("#formError").textContent = "";
        try {
          await api("POST", "/api/auth/forgot/reset", { username, answer: clean(ans.value), newPassword: pw.value, confirmPassword: cpw.value });
          done();
        } catch (err) {
          finish();
          if (err.errors) Object.entries(err.errors).forEach(([k, v]) => setErr(k, v));
          $("#formError").textContent = err.errors ? "" : err.message;
          refresh();
        }
      });
      ans.focus();
    }

    function done() {
      DS.app.innerHTML = shell(`<div class="card form-card done-card"><div class="done-ico">${ic("check")}</div><h2>Password updated</h2>
        <p class="muted">You can now log in with your new password. For your safety, you were logged out on all devices.</p>
        <button class="btn-primary w100" id="toLogin" type="button">Log In</button></div>`);
      $("#toLogin").addEventListener("click", () => go("login"));
    }
    step1();
  };


  /* ---------- Edit Profile ---------- */
  DS.screens["edit-profile"] = async function () {
    const u = state.user;
    const questions = await securityQuestions();
    DS.app.innerHTML = `<div class="round-head"><button class="back" id="b" aria-label="Back">${ic("back")}</button><h2>Edit Profile</h2></div>
      <form class="card form-card narrow" id="editForm" novalidate>
        <div class="row2">
          <div><div class="label-row"><label for="firstName"><b>First name</b></label>${counter("fCount", LIMITS.name)}</div>
            <input id="firstName" maxlength="${LIMITS.name}" value="${esc(u.firstName)}" autocomplete="given-name"><div class="field-err" data-err="firstName"></div></div>
          <div><div class="label-row"><label for="lastName"><b>Last name</b></label>${counter("lCount", LIMITS.name)}</div>
            <input id="lastName" maxlength="${LIMITS.name}" value="${esc(u.lastName)}" autocomplete="family-name"><div class="field-err" data-err="lastName"></div></div>
        </div>
        <label for="uname"><b>Username</b></label>
        <input id="uname" value="${esc(u.username)}" disabled>
        <div class="help">Your username is your login name and cannot be changed.</div>
        <div class="form-error" id="formError" role="alert"></div>
        <button class="btn-primary w100" id="save" type="submit">Save Changes</button>
      </form>
      <form class="card form-card narrow" id="secForm" novalidate style="margin-top:16px">
        <h3>Account recovery</h3>
        <p class="muted small" id="secState">Loading...</p>
        <label for="securityQuestion"><b>Security question</b></label>
        ${questionSelect("securityQuestion", questions)}
        <div class="field-err" data-err="securityQuestion"></div>
        <div class="label-row"><label for="securityAnswer"><b>Your answer</b></label>${counter("aCount", LIMITS.answer)}</div>
        <input id="securityAnswer" maxlength="${LIMITS.answer}" autocomplete="off" spellcheck="false">
        <div class="field-err" data-err="securityAnswer"></div>
        ${passwordField("currentPassword", "Current password", "current-password")}
        <div class="field-err" data-err="currentPassword"></div>
        <div class="form-error" id="secError" role="alert"></div>
        <button class="btn-secondary w100" id="secSave" type="submit">Save Security Question</button>
      </form>`;
    $("#b").addEventListener("click", () => go("profile"));
    bindCounter($("#firstName"), $("#fCount"), LIMITS.name); bindCounter($("#lastName"), $("#lCount"), LIMITS.name);
    bindCounter($("#securityAnswer"), $("#aCount"), LIMITS.answer); bindPasswordToggles($("#secForm"));
    api("GET", "/api/profile/security").then((s) => {
      $("#secState").textContent = s.question ? "Current question: " + s.question : "You have not set a security question yet. Set one so you can reset your password if you forget it.";
      if (s.question) $("#securityQuestion").value = s.question;
    }).catch(() => { $("#secState").textContent = ""; });
    $("#secForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      ["securityQuestion", "securityAnswer", "currentPassword"].forEach((k) => setErr(k, ""));
      const q = $("#securityQuestion").value, ans = clean($("#securityAnswer").value), cur = $("#currentPassword").value;
      let bad = false;
      if (!q) { setErr("securityQuestion", "Please choose a security question."); bad = true; }
      if (ans.length < 2) { setErr("securityAnswer", "Your answer must be at least 2 characters."); bad = true; }
      if (!cur) { setErr("currentPassword", "Enter your current password to confirm."); bad = true; }
      if (bad) return;
      const secDone = DS.busy($("#secSave"), "Saving..."); $("#secError").textContent = "";
      try {
        const out = await api("PATCH", "/api/profile/security", { securityQuestion: q, securityAnswer: ans, currentPassword: cur });
        $("#secState").textContent = "Current question: " + out.question; $("#securityAnswer").value = ""; $("#currentPassword").value = "";
        $("#aCount").textContent = "0/" + LIMITS.answer; DS.toast("Security question saved.");
      } catch (err) {
        if (err.errors) Object.entries(err.errors).forEach(([k, v]) => setErr(k, v)); else if (err.status === 401) { secDone(); return DS.fail(err); } else $("#secError").textContent = err.message;
      }
      secDone();
    });
    $("#editForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const firstName = clean($("#firstName").value), lastName = clean($("#lastName").value);
      setErr("firstName", NAME_RE.test(firstName) ? "" : "Use 2 to 30 letters (spaces, hyphen, period, apostrophe allowed).");
      setErr("lastName", NAME_RE.test(lastName) ? "" : "Use 2 to 30 letters (spaces, hyphen, period, apostrophe allowed).");
      if (!NAME_RE.test(firstName) || !NAME_RE.test(lastName)) return;
      const saveDone = DS.busy($("#save"), "Saving...");
      try {
        const out = await api("PATCH", "/api/profile", { firstName, lastName });
        DS.markVisited(); state.user = out.user; DS.toast("Profile updated."); go("profile");
      } catch (err) {
        saveDone();
        if (err.errors) Object.entries(err.errors).forEach(([k, v]) => setErr(k, v));
        else if (err.status === 401) return DS.fail(err); else $("#formError").textContent = err.message;
      }
    });
  };

  DS.logout = async function () {
    try { await api("POST", "/api/auth/logout"); } catch (e) { /* the session may already be gone */ }
    state.user = null; DS.resetSession(); go("login");
  };
})();
