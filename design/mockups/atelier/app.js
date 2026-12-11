/* Atelier — comportements partagés (thème, menu, onglets, copie) */
(function () {
  var root = document.documentElement;
  try { var saved = localStorage.getItem("atelier-theme"); if (saved) root.setAttribute("data-theme", saved); } catch (e) {}
  function setTheme(t) {
    if (t === "dark") root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    try { localStorage.setItem("atelier-theme", t); } catch (e) {}
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      b.setAttribute("aria-label", t === "dark" ? "Passer au thème clair" : "Passer au thème sombre");
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    var cur = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(cur);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.addEventListener("click", function () { setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"); });
    });
    var mb = document.querySelector(".menu-btn"), nav = document.querySelector(".nav");
    if (mb && nav) mb.addEventListener("click", function () {
      var o = nav.classList.toggle("is-open"); mb.setAttribute("aria-expanded", o ? "true" : "false");
    });
    document.querySelectorAll("[role=tablist]").forEach(function (list) {
      var tabs = [].slice.call(list.querySelectorAll("[role=tab]"));
      function select(t) {
        tabs.forEach(function (x) {
          var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
          document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
        });
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { select(t); });
        t.addEventListener("keydown", function (e) {
          var k = e.key, n = null;
          if (k === "ArrowRight") n = tabs[(i + 1) % tabs.length]; else if (k === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
          else if (k === "Home") n = tabs[0]; else if (k === "End") n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n); n.focus(); }
        });
      });
    });
    document.querySelectorAll(".copy-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var code = b.closest(".code").querySelector("code");
        if (navigator.clipboard) navigator.clipboard.writeText(code.innerText).catch(function () {});
        var l = b.querySelector("span"), old = l.textContent; l.textContent = "Copié"; setTimeout(function () { l.textContent = old; }, 1600);
      });
    });
  });
})();
