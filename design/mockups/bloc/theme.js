/* Bloc — bascule clair/sombre + bouton « Copier » (JS vanilla) */
(function () {
  var KEY = "bloc-theme", root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var prefers = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  root.setAttribute("data-theme", saved || prefers);
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try { localStorage.setItem(KEY, next); } catch (e) {}
      });
    });
    document.querySelectorAll("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var code = document.getElementById(b.getAttribute("data-copy"));
        var label = b.querySelector(".t"), old = label.textContent;
        var done = function () { label.textContent = "Copié !"; setTimeout(function () { label.textContent = old; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(code.innerText).then(done, done); else done();
      });
    });
  });
})();
