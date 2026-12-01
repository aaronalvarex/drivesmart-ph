/* DriveSmart PH - "Ask DriveSmart" chatbot panel (Feature 4) */
(function () {
  "use strict";
  const DS = window.DS;
  const { $, $$, esc, state } = DS;

  const CHIPS = ["What does a flashing red light mean?", "When am I not allowed to overtake?", "What is a yellow box?", "Who has the right of way at an intersection?"];
  function addMsg(role, text, note) {
    const d = document.createElement("div");
    d.className = "msg " + role; d.textContent = text;
    if (note) { const s = document.createElement("small"); s.textContent = note; d.appendChild(s); }
    $("#chatLog").appendChild(d);
    $("#chatLog").scrollTop = $("#chatLog").scrollHeight;
    return d;
  }
  const chatStatus = () => { $("#chatStatus").textContent = state.aiOnline ? "AI connected" : "Offline mode (searches the app's rules and signs)"; };
  DS.chatStatus = chatStatus;

  // A "typing" bubble with three moving dots while the answer is on its way
  function addTyping() {
    const d = document.createElement("div"); d.className = "msg bot typing"; d.setAttribute("role", "status"); d.setAttribute("aria-label", "DriveSmart is typing");
    d.innerHTML = '<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    $("#chatLog").appendChild(d); $("#chatLog").scrollTop = $("#chatLog").scrollHeight; return d;
  }
  let busy = false;
  async function send(text) {
    text = (text || $("#chatText").value).trim();
    if (!text || busy) return;
    busy = true; $("#chatText").value = ""; $("#chatSend").disabled = true; $("#chatChips").classList.add("hidden");
    addMsg("user", text);
    const wait = addTyping();
    const res = await AI.chat(text, state.chatHistory);
    wait.remove();
    addMsg("bot", res.text, res.source === "ai" ? "AI answer" : "Offline answer");
    state.chatHistory.push({ role: "user", text }, { role: "model", text: res.text });
    busy = false; $("#chatSend").disabled = false; $("#chatText").focus();
  }

  DS.openChat = function (prefill, autoSend) {
    $("#chat").classList.remove("hidden");
    chatStatus();
    if (!$("#chatLog").children.length) {
      addMsg("bot", "Hi" + (state.user ? " " + state.user.firstName : "") + "! Ask me about Philippine traffic rules or road signs.");
      $("#chatChips").innerHTML = CHIPS.map((c) => `<button type="button">${esc(c)}</button>`).join("");
      $$("#chatChips button").forEach((b) => b.addEventListener("click", () => send(b.textContent)));
    }
    if (prefill) { if (autoSend) send(prefill); else $("#chatText").value = prefill; }
    $("#chatText").focus();
  };
  $("#chatToggle").addEventListener("click", () => ($("#chat").classList.contains("hidden") ? DS.openChat() : $("#chat").classList.add("hidden")));
  $("#chatClose").addEventListener("click", () => $("#chat").classList.add("hidden"));
  $("#chatSend").addEventListener("click", () => send());
  $("#chatText").addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
})();
