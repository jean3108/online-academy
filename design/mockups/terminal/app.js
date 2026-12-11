/* Online Academy — DA « Terminal » — comportements de la maquette (JS vanilla) */
(function () {
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Thème clair / sombre */
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("oa-theme", t); } catch (e) {}
    $$("[data-theme-toggle]").forEach(function (b) {
      var dark = t === "dark";
      b.setAttribute("aria-pressed", dark ? "true" : "false");
      var l = $(".tt-label", b); if (l) l.textContent = dark ? "sombre" : "clair";
      var g = $(".tt-glyph", b); if (g) g.textContent = dark ? "●" : "○";
      b.setAttribute("aria-label", "Basculer le thème (actuellement " + (dark ? "sombre" : "clair") + ")");
    });
  }
  $$("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () { applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"); });
  });
  applyTheme(root.getAttribute("data-theme") || "dark");

  /* Menu mobile */
  var mb = $(".menu-btn"), nav = $(".nav");
  if (mb && nav) mb.addEventListener("click", function () {
    var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o ? "true" : "false");
  });

  /* Palette de commandes */
  var pal = $("#palette");
  if (pal) {
    var cmds = [
      ["aller", "Accueil", "index.html", "g h"], ["aller", "Tableau de bord", "dashboard.html", "g d"],
      ["aller", "Reprendre : Python — les boucles", "course.html", "g r"], ["aller", "Parcours : Développeur web full-stack", "index.html#parcours", ""],
      ["aller", "Cours : SQL et bases de données", "index.html#cours", ""], ["aller", "Cours : Réseaux & TCP/IP", "index.html#cours", ""],
      ["aller", "Mes questions", "course.html#questions", "g q"], ["aller", "Mes notes", "course.html#notes", "g n"],
      ["action", "Basculer thème clair / sombre", "#theme", "t"], ["aide", "Foire aux questions", "course.html#faq", "?"]
    ];
    var inp = $("input", pal), list = $(".pal-list", pal), sel = 0, shown = [];
    var render = function () {
      var q = inp.value.trim().toLowerCase();
      shown = cmds.filter(function (c) { return !q || (c[0] + " " + c[1]).toLowerCase().indexOf(q) > -1; });
      sel = Math.min(sel, Math.max(shown.length - 1, 0));
      list.innerHTML = "";
      if (!shown.length) { var e = document.createElement("li"); e.textContent = "Aucune commande. Essayez « tableau »."; e.style.cursor = "default"; list.appendChild(e); return; }
      shown.forEach(function (c, i) {
        var li = document.createElement("li"); li.setAttribute("role", "option"); li.id = "pal-" + i;
        li.setAttribute("aria-selected", i === sel ? "true" : "false");
        li.innerHTML = '<span class="k"></span><span class="t"></span><span class="hint"></span>';
        $(".k", li).textContent = c[0]; $(".t", li).textContent = c[1]; $(".hint", li).textContent = c[3];
        li.addEventListener("click", function () { run(c); });
        li.addEventListener("mousemove", function () { sel = i; mark(); });
        list.appendChild(li);
      });
      inp.setAttribute("aria-activedescendant", "pal-" + sel);
    };
    var mark = function () { $$("li", list).forEach(function (li, i) { li.setAttribute("aria-selected", i === sel ? "true" : "false"); }); inp.setAttribute("aria-activedescendant", "pal-" + sel); };
    var run = function (c) {
      if (c[2] === "#theme") { applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"); pal.close(); }
      else { pal.close(); location.href = c[2]; }
    };
    var open = function () { inp.value = ""; sel = 0; render(); if (!pal.open) pal.showModal(); inp.focus(); };
    $$("[data-open-palette]").forEach(function (b) { b.addEventListener("click", open); });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.open ? pal.close() : open(); }
    });
    inp.addEventListener("input", function () { sel = 0; render(); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); }
      else if (e.key === "Enter" && shown[sel]) { e.preventDefault(); run(shown[sel]); }
    });
    pal.addEventListener("click", function (e) { if (e.target === pal) pal.close(); });
  }

  /* Barres de progression en caractères */
  $$(".cbar[data-v]").forEach(function (el) {
    var v = +el.getAttribute("data-v"), n = +(el.getAttribute("data-n") || 10);
    var f = Math.round(v / 100 * n), pad = el.hasAttribute("data-bare");
    el.setAttribute("role", "img"); el.setAttribute("aria-label", "Progression : " + v + " %");
    el.innerHTML = "[" + '<span class="f">' + new Array(f + 1).join("█") + '</span><span class="e">' + new Array(n - f + 1).join("░") + "</span>]" + (pad ? "" : " <b>" + v + " %</b>");
  });

  /* Couvertures ASCII générées par hachage du slug */
  function hash(str) { var h = 1779033703 ^ str.length; for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  $$("[data-cover]").forEach(function (el) {
    var slug = el.getAttribute("data-cover"), r = hash(slug), W = +(el.getAttribute("data-w") || 44), H = +(el.getAttribute("data-h") || 9);
    var cx = r() * W, cy = r() * H, kind = Math.floor(r() * 3), ramp = " ·:░▒▓█", acc = [r(), r(), r()];
    var glyphs = ["{}", "</>", "01", "$_", "[]", "=>"], g = glyphs[Math.floor(r() * glyphs.length)];
    var out = "";
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var dx = (x - cx) / 2.1, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy), v;
        if (kind === 0) v = 1 - d / 7.5; else if (kind === 1) v = Math.sin(x / 3 + acc[0] * 6) * .5 + Math.cos(y * 0.9 + acc[1] * 6) * .4; else v = 1 - Math.abs(((x / 2 + y * 1.3 + acc[2] * 10) % 7) - 3.5) / 3.5;
        v = v * .85 + (r() - .5) * .55; var i = Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)));
        var c = ramp.charAt(i);
        if (c === "░" || c === "·" || c === ":") out += '<span class="d">' + c + "</span>"; else if (c === "█" && r() > .82) out += '<span class="a">' + g.charAt(0) + "</span>"; else out += c;
      }
      out += "\n";
    }
    el.innerHTML = out + (el.getAttribute("data-label") ? '<span class="t">' + el.getAttribute("data-label") + "</span>" : "");
    el.setAttribute("aria-hidden", "true");
  });

  /* Heatmap de série */
  var heat = $("[data-heat]");
  if (heat) {
    var rr = hash("serie-camille"), html = "";
    for (var i = 0; i < 84; i++) { var l = i > 70 ? 3 + (rr() > .5 ? 1 : 0) : (rr() < .22 ? 0 : Math.ceil(rr() * 4)); if (i >= 77 + 0 && i > 82) l = 4; html += '<i data-l="' + l + '"></i>'; }
    heat.innerHTML = html;
  }

  /* Filtres de catalogue */
  var chips = $$("[data-filter]");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (o) { o.setAttribute("aria-pressed", o === c ? "true" : "false"); });
      var f = c.getAttribute("data-filter"), n = 0;
      $$("[data-cat]").forEach(function (card) { var ok = f === "tous" || card.getAttribute("data-cat") === f; card.hidden = !ok; if (ok) n++; });
      var s = $("#filter-status"); if (s) s.textContent = n + " cours affichés";
    });
  });

  /* Onglets ARIA */
  $$("[role=tablist]").forEach(function (tl) {
    var tabs = $$("[role=tab]", tl);
    var show = function (t, focus) {
      tabs.forEach(function (o) { var on = o === t; o.setAttribute("aria-selected", on ? "true" : "false"); o.tabIndex = on ? 0 : -1; var p = document.getElementById(o.getAttribute("aria-controls")); if (p) p.hidden = !on; });
      if (focus) t.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(t); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, j = k === "ArrowRight" ? i + 1 : k === "ArrowLeft" ? i - 1 : k === "Home" ? 0 : k === "End" ? tabs.length - 1 : -1;
        if (j > -1) { e.preventDefault(); show(tabs[(j + tabs.length) % tabs.length], true); }
      });
    });
    var h = location.hash.slice(1), want = tabs.filter(function (t) { return t.id === "tab-" + h; })[0];
    if (want) show(want);
  });

  /* Q&A : public / privé */
  $$(".seg[data-seg] button").forEach(function (b) {
    b.addEventListener("click", function () {
      var seg = b.parentNode; $$("button", seg).forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      var v = b.getAttribute("data-v"), n = 0;
      $$("[data-vis]").forEach(function (m) { var ok = v === "tout" || m.getAttribute("data-vis") === v; m.hidden = !ok; if (ok) n++; });
      var s = $("#qa-status"); if (s) s.textContent = n + " fil" + (n > 1 ? "s" : "") + " affiché" + (n > 1 ? "s" : "");
    });
  });
  var ask = $("#ask-form");
  if (ask) ask.addEventListener("submit", function (e) { e.preventDefault(); var s = $("#ask-status"); s.textContent = "✓ Question envoyée. Vous serez notifié(e) de la réponse."; ask.reset(); });

  /* Blocs de code : copier / exécuter */
  $$(".codeblock").forEach(function (cb) {
    var copy = $("[data-copy]", cb), run = $("[data-run]", cb), out = $(".out", cb);
    if (copy) copy.addEventListener("click", function () {
      var t = $("code", cb).textContent.replace(/^\s*\d+\s?/gm, "");
      if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function () {});
      var o = copy.textContent; copy.textContent = "✓ copié"; setTimeout(function () { copy.textContent = o; }, 1500);
    });
    if (run && out) run.addEventListener("click", function () { out.hidden = !out.hidden; run.setAttribute("aria-expanded", out.hidden ? "false" : "true"); });
  });

  /* Quiz QCM */
  var quiz = $("#quiz-form");
  if (quiz) {
    var rep = $("#quiz-report"), answers = JSON.parse(quiz.getAttribute("data-answers")), why = JSON.parse(quiz.getAttribute("data-why"));
    quiz.addEventListener("submit", function (e) {
      e.preventDefault();
      var pass = 0, fail = 0, rows = "";
      Object.keys(answers).forEach(function (q, i) {
        var c = $("input[name=" + q + "]:checked", quiz), fs = $("[data-q=" + q + "]", quiz), title = $("legend .qt", fs).textContent;
        var got = c ? c.value : null, ok = got === answers[q];
        var lab = function (v) { var o = $("input[name=" + q + "][value=" + v + "]", quiz); return o ? $(".txt", o.closest("label")).textContent : "(aucune réponse)"; };
        if (ok) pass++; else fail++;
        rows += '<div class="rep-row ' + (ok ? "pass" : "fail") + '"><span class="badge">' + (ok ? "PASS" : "FAIL") + "</span>q" + (i + 1) + " · " + title;
        if (!ok) rows += '<div class="diff" role="group" aria-label="Différence entre votre réponse et la correction"><div class="m">- ' + lab(got) + '</div><div class="p">+ ' + lab(answers[q]) + "</div></div>";
        rows += '<span class="why">' + (ok ? "✓ " : "↳ ") + why[q] + "</span></div>";
      });
      var tot = pass + fail, pct = Math.round(pass / tot * 100), f = Math.round(pass / tot * 10);
      rows += '<div class="rep-sum">Tests : <span class="rep-ok">' + pass + " réussie" + (pass > 1 ? "s" : "") + "</span>, <span class=\"" + (fail ? "rep-bad" : "") + '">' + fail + " échouée" + (fail > 1 ? "s" : "") + "</span>, " + tot + ' au total<span class="bar">[' + new Array(f + 1).join("█") + new Array(11 - f).join("░") + "] " + pct + " % · +" + pass * 10 + " XP</span></div>";
      rep.innerHTML = rows; rep.hidden = false; rep.setAttribute("tabindex", "-1"); rep.focus({ preventScroll: true }); rep.scrollIntoView({ block: "nearest", behavior: "smooth" });
      var st = $("#quiz-state"); if (st) st.textContent = fail ? "Corrigez les échecs puis relancez." : "Tous les tests passent.";
    });
    quiz.addEventListener("reset", function () { rep.hidden = true; rep.innerHTML = ""; var st = $("#quiz-state"); if (st) st.textContent = "3 questions · 1 tentative par minute"; });
  }

  /* Notes locales */
  var notes = $("#notes"), ns = $("#notes-state");
  if (notes) {
    try { var sv = localStorage.getItem("oa-notes"); if (sv) notes.value = sv; } catch (e) {}
    var t; notes.addEventListener("input", function () {
      ns.innerHTML = "○ modifications non enregistrées…"; clearTimeout(t);
      t = setTimeout(function () { try { localStorage.setItem("oa-notes", notes.value); } catch (e) {} ns.innerHTML = '<span class="dot">●</span> enregistré à l’instant'; var sb = $("#sb-save"); if (sb) sb.textContent = "enregistré"; }, 500);
    });
  }

  /* Plan du cours (mobile) + séparateur redimensionnable */
  var side = $(".side"), plan = $(".plan-btn"), scrim = $(".side-scrim");
  if (side && plan) {
    var toggle = function (o) { side.classList.toggle("open", o); plan.setAttribute("aria-expanded", o ? "true" : "false"); if (scrim) scrim.hidden = !o; };
    plan.addEventListener("click", function () { toggle(!side.classList.contains("open")); });
    if (scrim) scrim.addEventListener("click", function () { toggle(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && side.classList.contains("open")) { toggle(false); plan.focus(); } });
  }
  var sp = $(".splitter");
  if (sp) {
    var setW = function (w) { w = Math.max(240, Math.min(480, w)); root.style.setProperty("--side-w", w + "px"); sp.setAttribute("aria-valuenow", Math.round(w)); };
    sp.addEventListener("pointerdown", function (e) {
      sp.setPointerCapture(e.pointerId); sp.classList.add("drag");
      var mv = function (ev) { setW(ev.clientX); }, up = function () { sp.classList.remove("drag"); sp.removeEventListener("pointermove", mv); sp.removeEventListener("pointerup", up); };
      sp.addEventListener("pointermove", mv); sp.addEventListener("pointerup", up);
    });
    sp.addEventListener("keydown", function (e) { var w = +sp.getAttribute("aria-valuenow"); if (e.key === "ArrowLeft") { e.preventDefault(); setW(w - 24); } if (e.key === "ArrowRight") { e.preventDefault(); setW(w + 24); } });
  }
})();
