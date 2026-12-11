/* Grille — interactions (JS vanilla) */
(function () {
  var root = document.documentElement;

  /* Thème clair / sombre */
  function syncToggle() {
    var dark = root.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(dark));
      b.setAttribute('aria-label', dark ? 'Basculer en mode clair' : 'Basculer en mode sombre');
    });
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('oa-theme', next); } catch (e) {}
      syncToggle();
    });
  });
  syncToggle();

  /* Menu mobile */
  var mb = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    mb.setAttribute('aria-expanded', String(open));
  });

  /* Plan du cours : replié sur mobile, ouvert sur desktop */
  var plan = document.querySelector('.plan__head');
  if (plan) {
    var mq = window.matchMedia('(max-width: 900px)');
    var apply = function () { plan.open = !mq.matches; };
    apply();
    mq.addEventListener('change', apply);
  }

  /* Onglets */
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* Quiz QCM */
  var quiz = document.querySelector('[data-quiz]');
  if (quiz) {
    var correct = quiz.getAttribute('data-correct');
    var check = quiz.querySelector('[data-check]');
    var reset = quiz.querySelector('[data-reset]');
    var ok = quiz.querySelector('.feedback--ok'), ko = quiz.querySelector('.feedback--ko');
    var radios = quiz.querySelectorAll('input[type=radio]');
    var status = quiz.querySelector('[data-status]');
    radios.forEach(function (r) { r.addEventListener('change', function () { check.disabled = false; }); });
    quiz.addEventListener('submit', function (e) {
      e.preventDefault();
      var sel = quiz.querySelector('input:checked');
      if (!sel) return;
      quiz.classList.add('is-done');
      radios.forEach(function (r) { r.disabled = true; });
      var good = sel.value === correct;
      quiz.querySelectorAll('.opt').forEach(function (o) {
        var v = o.querySelector('input').value;
        if (v === correct) o.classList.add('is-right');
        else if (o.querySelector('input') === sel) o.classList.add('is-wrong');
      });
      (good ? ok : ko).classList.add('is-on');
      (good ? ko : ok).classList.remove('is-on');
      check.hidden = true; reset.hidden = false;
      if (status) { status.textContent = good ? 'Réussi' : 'À revoir'; status.className = 'tag ' + (good ? 'tag--ok' : 'tag--danger'); }
      (good ? ok : ko).setAttribute('tabindex', '-1');
      (good ? ok : ko).focus();
    });
    reset.addEventListener('click', function () {
      quiz.classList.remove('is-done');
      radios.forEach(function (r) { r.disabled = false; r.checked = false; });
      quiz.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('is-right', 'is-wrong'); });
      ok.classList.remove('is-on'); ko.classList.remove('is-on');
      check.hidden = false; check.disabled = true; reset.hidden = true;
      if (status) { status.textContent = 'Non répondu'; status.className = 'tag'; }
    });
  }

  /* Copier le code (simulation) */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var pre = document.getElementById(b.getAttribute('data-copy'));
      if (navigator.clipboard && pre) navigator.clipboard.writeText(pre.innerText).catch(function () {});
      var l = b.querySelector('span'), old = l.textContent;
      l.textContent = 'Copié'; setTimeout(function () { l.textContent = old; }, 1500);
    });
  });

  /* Exécuter le code (simulation) */
  document.querySelectorAll('[data-run]').forEach(function (b) {
    b.addEventListener('click', function () {
      var out = document.getElementById(b.getAttribute('data-run'));
      out.hidden = false;
    });
  });

  /* Sommaire : surlignage de la section visible */
  var toc = document.querySelectorAll('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {};
    toc.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { toc.forEach(function (a) { a.classList.remove('is-on'); }); map[e.target.id].classList.add('is-on'); }
      });
    }, { rootMargin: '0px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* Formulaires de démo */
  document.querySelectorAll('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = f.querySelector('[data-msg]'); if (m) m.hidden = false;
    });
  });
})();
