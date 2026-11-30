/* ==========================================================================
   site.js — Interactions du portfolio (amélioration progressive : sans JS,
   tout le contenu reste visible et les liens fonctionnent).
   1. Apparitions au défilement   2. Lien actif de la navigation
   3. Registre des contrôles (hero)   4. Filtre des études de cas
   5. Démonstrateur WHERE / ON (page CinéFlux)
   ========================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ready(fn) {
    if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
  }


  /* 1. Apparitions : fondu + glissement de 14 px, une seule fois -------------- */
  function reveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!document.documentElement.classList.contains('js-reveal')) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (n) { io.observe(n); });
  }

  /* 2. Navigation : souligne la section lue (accueil uniquement) -------------- */
  function activeNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href*="#"]:not(.nav-cta)'));
    var pairs = links.map(function (a) {
      var id = a.getAttribute('href').split('#')[1];
      return { a: a, el: id && document.getElementById(id) };
    }).filter(function (p) { return p.el; });
    if (!pairs.length) return;
    var current = null, queued = false;
    function update() {
      queued = false;
      var line = window.innerHeight * 0.35, cur = null;
      pairs.forEach(function (p) { if (p.el.getBoundingClientRect().top <= line) cur = p.a; });
      if (cur === current) return;
      if (current) current.removeAttribute('aria-current');
      if (cur) cur.setAttribute('aria-current', 'true');
      current = cur;
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* 3. Registre des contrôles ---------------------------------------------------
     Trois anomalies réelles, tirées des études de cas. Chaque contrôle a un état
     « donnée brute » et un état « après contrôle ». */
  var CHECKS = [
    {
      q: "Sur une partie des lignes, le chiffre d'affaires saisi est faux d'un facteur 10.",
      src: 'Exemple : une ligne du fichier', link: 'projets/dashboard-adidas.html#methode',
      raw: { rows: [['CA saisi', 100, '600 000 $', 'is-bad'], ['Prix × qté', 10, '60 000 $', '']],
             v: ['is-bad', 'ÉCART', 'Le CA saisi ne correspond pas au prix × quantité : il est 10 fois trop élevé.'] },
      fixed: { rows: [['CA corrigé', 10, '60 000 $', 'is-ok'], ['Prix × qté', 10, '60 000 $', '']],
               v: ['', 'CORRIGÉ', 'CA recalculé (prix unitaire × quantité) sur toutes les lignes, avant de construire le tableau de bord.'] }
    },
    {
      q: "Combien d'abonnés inscrits en 2026 n'ont rien regardé en septembre ?",
      src: 'SAÉ 1.01 · question 34', link: 'projets/sql-cineflux.html#methode',
      raw: { rows: [['Lignes', 74, '111', 'is-bad'], ['À zéro', 0, '0', 'is-bad']],
             v: ['is-bad', 'PIÈGE', 'Filtre de date dans le WHERE : il annule le LEFT JOIN et 39 abonnés disparaissent du résultat.'] },
      fixed: { rows: [['Lignes', 100, '150', 'is-ok'], ['À zéro', 26, '39', 'is-ok']],
               v: ['', 'CORRIGÉ', 'Condition déplacée dans le ON : les 150 inscrits de 2026 sont gardés, dont 39 sans visionnage.'] }
    },
    {
      q: 'Peut-on comparer directement les ventes de 2020 et de 2021 ?',
      src: 'Couverture : États présents par année', link: 'projets/dashboard-adidas.html#resultat',
      raw: { rows: [['2020', 18, '9 États', ''], ['2021', 92, '46 États', '']],
             v: ['is-warn', 'À VÉRIFIER', 'Une hausse brute entre les deux années mélangerait croissance réelle et extension du périmètre.'] },
      fixed: { rows: [['2020', 18, '9 États', ''], ['2021', 92, '46 États', '']],
               v: ['is-warn', 'SIGNALÉ', "Évolution brute signalée comme non comparable dans l'analyse, plutôt que présentée comme une performance."] }
    }
  ];

  function ledger() {
    var box = document.querySelector('[data-ledger]');
    if (!box) return;
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    var switches = Array.prototype.slice.call(box.querySelectorAll('[data-state]'));
    var panel = box.querySelector('[role="tabpanel"]');
    var qEl = box.querySelector('[data-q]'), rowsEl = box.querySelector('[data-rows]');
    var vEl = box.querySelector('[data-verdict]'), srcEl = box.querySelector('[data-src]'), linkEl = box.querySelector('[data-link]');
    var idx = 0, state = 'fixed';

    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

    function render(animateText) {
      var c = CHECKS[idx], s = c[state];
      // Les barres existantes changent de largeur (transition CSS) au lieu d'être recréées
      var rows = rowsEl.querySelectorAll('.lrow');
      if (rows.length !== s.rows.length || animateText) {
        rowsEl.innerHTML = s.rows.map(function (r) {
          return '<div class="lrow"><span class="lrow-label">' + esc(r[0]) + '</span><span class="lbar ' + r[3] + '"><i style="--w:0%"></i></span><span class="lval">' + esc(r[2]) + '</span></div>';
        }).join('');
        rows = rowsEl.querySelectorAll('.lrow');
        void rowsEl.offsetWidth;
      }
      s.rows.forEach(function (r, i) {
        var row = rows[i];
        row.querySelector('.lrow-label').textContent = r[0];
        row.querySelector('.lval').textContent = r[2];
        var bar = row.querySelector('.lbar');
        bar.className = 'lbar ' + r[3];
        bar.firstElementChild.style.setProperty('--w', r[1] + '%');
      });
      qEl.textContent = c.q;
      srcEl.textContent = c.src;
      linkEl.setAttribute('href', c.link);
      vEl.className = 'ledger-verdict ' + s.v[0];
      vEl.innerHTML = '<span class="stamp">' + esc(s.v[1]) + '</span><span>' + esc(s.v[2]) + '</span>';
      if (animateText && !reduce) { qEl.classList.remove('fade'); void qEl.offsetWidth; qEl.classList.add('fade'); }
      switches.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.state === state)); });
      tabs.forEach(function (t, i) {
        t.setAttribute('aria-selected', String(i === idx));
        t.tabIndex = i === idx ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', tabs[idx].id);
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { idx = i; state = 'fixed'; render(true); });
      t.addEventListener('keydown', function (ev) {
        var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        ev.preventDefault();
        idx = (idx + d + tabs.length) % tabs.length; state = 'fixed'; render(true); tabs[idx].focus();
      });
    });
    switches.forEach(function (b) {
      b.addEventListener('click', function () { state = b.dataset.state; render(false); });
    });

    // Premier affichage : on montre la donnée brute, puis le contrôle s'applique
    if (!reduce && 'IntersectionObserver' in window) {
      state = 'raw'; render(true);
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) {
          io.disconnect();
          setTimeout(function () { if (state === 'raw' && idx === 0) { state = 'fixed'; render(false); } }, 1100);
        }
      }, { threshold: 0.5 });
      io.observe(box);
    } else {
      render(false);
    }
  }

  /* 4. Filtre des études de cas : estompe plutôt que masquer (la grille reste stable) */
  function filters() {
    var btns = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.case[data-kind]'));
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.filter;
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        cards.forEach(function (c) {
          var on = f === 'all' || c.dataset.kind === f;
          c.classList.toggle('is-dim', !on);
          if (on) c.removeAttribute('tabindex'); else c.setAttribute('tabindex', '-1');
        });
      });
    });
  }

  /* 5. Démonstrateur WHERE / ON ------------------------------------------------ */
  function whereOn() {
    var demo = document.querySelector('[data-demo="where-on"]');
    if (!demo) return;
    var V = {
      where: { label: 'Première version', rows: [74, '111'], zero: [0, '0'], cls: 'is-bad', stamp: 'FAUX',
               text: "111 lignes et aucun abonné à 0, alors que 150 abonnés se sont inscrits en 2026. Le WHERE s'applique après la jointure : il élimine les lignes NULL créées par le LEFT JOIN." },
      on: { label: 'Version corrigée', rows: [100, '150'], zero: [26, '39'], cls: 'is-ok', stamp: 'JUSTE',
            text: 'La condition sur septembre passe dans le ON : elle choisit les visionnages accrochés à chaque abonné sans supprimer l’abonné. 150 inscrits, dont 39 à 0.' }
    };
    var btns = demo.querySelectorAll('[data-v]');
    function set(k) {
      var v = V[k];
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === k)); });
      demo.querySelector('[data-label]').textContent = v.label;
      demo.querySelectorAll('[data-code]').forEach(function (p) { p.hidden = p.dataset.code !== k; });
      ['rows', 'zero'].forEach(function (n) {
        var bar = demo.querySelector('[data-bar="' + n + '"]');
        bar.className = 'lbar ' + v.cls;
        bar.firstElementChild.style.setProperty('--w', v[n][0] + '%');
        demo.querySelector('[data-val="' + n + '"]').textContent = v[n][1];
      });
      var verdict = demo.querySelector('[data-verdict]');
      verdict.className = 'ledger-verdict ' + (k === 'where' ? 'is-bad' : '');
      verdict.innerHTML = '';
      var st = document.createElement('span'); st.className = 'stamp'; st.textContent = v.stamp;
      var tx = document.createElement('span'); tx.textContent = v.text;
      verdict.appendChild(st); verdict.appendChild(tx);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.v); }); });
  }
  // Appelé en dernier : CHECKS et les fonctions sont alors définis
  ready(function () {
    reveal();
    activeNav();
    ledger();
    filters();
    whereOn();
  });
})();
