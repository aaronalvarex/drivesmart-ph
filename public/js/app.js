/* DriveSmart PH - start-up: check the login, register the service worker, and start the router */
(async function () {
  "use strict";
  const DS = window.DS;
  const state = DS.state;

  // "Install app" support (works on HTTPS or localhost)
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); state.installPrompt = e;
    const row = document.getElementById("installRow"); if (row) row.hidden = false;
  });
  window.addEventListener("appinstalled", () => { state.installPrompt = null; });
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => { /* not available on plain http over Wi-Fi */ }));
  }

  window.addEventListener("hashchange", DS.route);

  try {
    const [me, health] = await Promise.all([DS.api("GET", "/api/auth/me").catch(() => ({ user: null })), AI.health()]);
    state.user = me.user; if (me.user) DS.markVisited(); state.aiOnline = !!health.ai;
  } catch (e) { /* the screens will show errors */ }
  DS.chatStatus();
  DS.route();
})();
