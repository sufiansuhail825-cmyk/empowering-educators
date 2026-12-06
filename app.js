(function () {
  "use strict";

  // Edit colours and names here. "btn" is the button colour on the selection
  // screen (matches the slide); "lit" is the fill colour shown when the screen
  // lights up (slightly brighter so it reads well from a distance).
  var DOMAINS = [
    { id: 1, name: "Pedagogical Innovation",         btn: "#cb7c2e", lit: "#ff8c1a" },
    { id: 2, name: "Assessment & Academic Integrity", btn: "#3a63e4", lit: "#2f5bff" },
    { id: 3, name: "Student Empowerment & Readiness", btn: "#3e8045", lit: "#1faa3c" },
    { id: 4, name: "Digital Competence",              btn: "#652cd4", lit: "#7a2cff" },
    { id: 5, name: "Professional Engagement",         btn: "#c93b76", lit: "#ff2d7a" }
  ];

  var ICONS = {
    1: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    2: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    3: '<circle cx="12" cy="4" r="2"/><path d="M6.5 7.5 12 9.5l5.5-2"/><path d="M12 9.5v4"/><path d="m12 13.5-2.5 3.5M12 13.5l2.5 3.5"/><path d="M2.5 14c.5 4 4 7 9.5 7s9-3 9.5-7"/>',
    4: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/><path d="m10 8-2.5 2L10 12"/><path d="m14 8 2.5 2L14 12"/>',
    5: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>'
  };
  function svg(id) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[id] + "</svg>";
  }

  var list = document.getElementById("domains");
  var lit = document.getElementById("lit");
  var litLabel = document.getElementById("litLabel");
  var litNum = document.getElementById("litNum");
  var litIcon = document.getElementById("litIcon");
  var litName = document.getElementById("litName");
  var backBtn = document.getElementById("back");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  var wakeLock = null;
  var hideTimer = null;
  var closeTimer = null;
  var current = null;

  // Build buttons
  DOMAINS.forEach(function (d) {
    var li = document.createElement("li");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "domain";
    b.style.background = d.btn;
    b.innerHTML = '<span class="num">' + d.id + '</span><span class="ico">' + svg(d.id) + "</span><span></span>";
    b.lastChild.textContent = d.name;
    b.addEventListener("click", function (e) {
      light(d, e.clientX, e.clientY, true);
    });
    li.appendChild(b);
    list.appendChild(li);
  });

  // ---------- Screen wake lock (keeps the phone lit) ----------
  function requestWake() {
    if (!("wakeLock" in navigator)) return;
    navigator.wakeLock.request("screen").then(function (l) {
      wakeLock = l;
      l.addEventListener("release", function () { wakeLock = null; });
    }).catch(function () {});
  }
  function releaseWake() {
    if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
  }
  // Wake lock is dropped when the tab is hidden; re-acquire on return.
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && current) requestWake();
  });

  // ---------- Light up ----------
  function light(d, x, y, pushState) {
    current = d;
    clearTimeout(closeTimer);
    lit.style.setProperty("--fill", d.lit);
    lit.style.setProperty("--x", (x == null ? innerWidth / 2 : x) + "px");
    lit.style.setProperty("--y", (y == null ? innerHeight / 2 : y) + "px");
    litNum.textContent = d.id;
    litIcon.innerHTML = svg(d.id);
    litName.textContent = d.name;

    lit.hidden = false;
    // Force reflow so the clip-path transition runs from the tap point.
    void lit.offsetWidth;
    lit.classList.add("open");
    litLabel.classList.add("show");
    backBtn.classList.remove("show");

    // Match the phone's status bar to the fill colour.
    themeMeta.setAttribute("content", d.lit);
    requestWake();
    if (pushState) history.pushState({ d: d.id }, "", "#" + d.id);

    // Fade the text after a moment so the screen is pure colour.
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { litLabel.classList.remove("show"); }, 2500);
  }

  function dim() {
    current = null;
    clearTimeout(hideTimer);
    lit.classList.remove("open");
    litLabel.classList.remove("show");
    backBtn.classList.remove("show");
    themeMeta.setAttribute("content", "#ffffff");
    releaseWake();
    closeTimer = setTimeout(function () { lit.hidden = true; }, 700);
  }

  // Tap the lit screen to reveal the "Change domain" button for a few seconds.
  lit.addEventListener("click", function (e) {
    if (e.target === backBtn) return;
    backBtn.classList.add("show");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { backBtn.classList.remove("show"); }, 3500);
  });

  backBtn.addEventListener("click", function () {
    if (history.state && history.state.d) history.back();
    else dim();
  });

  // Browser back button also returns to selection.
  window.addEventListener("popstate", function () {
    if (current) dim();
  });

  // Deep link, e.g. https://your-site.pages.dev/#3 opens domain 3 directly.
  var m = location.hash.match(/^#([1-5])$/);
  if (m) {
    history.replaceState(null, "", location.pathname);
    // Opening via deep link needs a user gesture for wake lock; colour still shows.
    light(DOMAINS[+m[1] - 1], null, null, false);
  }
})();
