(function () {
  'use strict';
  var root = document.documentElement;

  /* ---------- theme ---------- */
  var KEY = 'tier-theme';
  function readTheme() {
    try { var v = localStorage.getItem(KEY); if (v === 'light' || v === 'dark') { return v; } } catch (e) {}
    return 'dark';
  }
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    var b = document.getElementById('themeBtn');
    if (b) {
      b.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
      b.querySelector('.lbl').textContent = t === 'light' ? 'نهاري' : 'ليلي';
    }
  }
  applyTheme(readTheme());
  var tb = document.getElementById('themeBtn');
  if (tb) {
    tb.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  }

  /* ---------- progress ---------- */
  var bar = document.getElementById('pbar');
  function onScroll() {
    var h = root, max = h.scrollHeight - h.clientHeight;
    if (bar) { bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0).toFixed(1) + '%'; }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- journey ---------- */
  var STEPS = window.STEPS || [];
  var FLOW = [
    { active: ['pres'], wires: [] },
    { active: ['app'], wires: ['pa'] },
    { active: ['app', 'data'], wires: ['ad'] },
    { active: ['data'], wires: ['ad'] },
    { active: ['app'], wires: ['ad'] },
    { active: ['pres'], wires: ['pa'] },
    { active: ['app'], wires: ['ad'] },
    { active: ['pres'], wires: ['pa'] }
  ];
  var idx = 0;
  var tiers = { pres: document.querySelector('[data-tier="pres"]'), app: document.querySelector('[data-tier="app"]'), data: document.querySelector('[data-tier="data"]') };
  var wires = { pa: document.getElementById('wire-pa'), ad: document.getElementById('wire-ad') };
  var live = document.getElementById('stepLive');
  var dots = document.getElementById('stepDots');

  function render() {
    var s = STEPS[idx], f = FLOW[idx] || FLOW[0];
    if (!s) { return; }
    document.getElementById('stepNum').textContent = s.n;
    document.getElementById('stepTotal').textContent = STEPS.length;
    document.getElementById('stepTitle').textContent = s.title;
    document.getElementById('stepText').textContent = s.text;
    document.getElementById('stepPayload').textContent = s.payload;
    document.getElementById('stepRule').textContent = s.rule;
    document.getElementById('stepWho').textContent = s.student;
    Object.keys(tiers).forEach(function (k) {
      var el = tiers[k];
      if (!el) { return; }
      var on = f.active.indexOf(k) > -1;
      el.classList.toggle('is-active', on);
      var pk = el.querySelector('.packet');
      if (pk) {
        var show = on && (k === tierKey(s.tier) || (k === 'app' && s.tier === 'البيانات'));
        pk.textContent = show ? s.payload : '';
        pk.classList.toggle('show', !!show);
      }
    });
    Object.keys(wires).forEach(function (k) {
      if (wires[k]) { wires[k].classList.toggle('on', f.wires.indexOf(k) > -1); }
    });
    Array.prototype.forEach.call(dots.children, function (d, i) {
      d.setAttribute('aria-current', i === idx ? 'true' : 'false');
    });
    document.getElementById('prevBtn').disabled = idx === 0;
    document.getElementById('nextBtn').disabled = idx === STEPS.length - 1;
    if (live) { live.textContent = 'الخطوة ' + s.n + ' من ' + STEPS.length + ': ' + s.title; }
  }
  function tierKey(t) { return t === 'العرض' ? 'pres' : (t === 'التطبيقات' ? 'app' : 'data'); }
  function go(n) { idx = Math.max(0, Math.min(STEPS.length - 1, n)); render(); }

  if (STEPS.length && dots) {
    STEPS.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'الخطوة ' + s.n + ': ' + s.title);
      b.addEventListener('click', function () { go(i); });
      dots.appendChild(b);
    });
    document.getElementById('prevBtn').addEventListener('click', function () { go(idx - 1); });
    document.getElementById('nextBtn').addEventListener('click', function () { go(idx + 1); });
    document.addEventListener('keydown', function (e) {
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) { return; }
      if (e.key === 'ArrowLeft') { go(idx + 1); }
      if (e.key === 'ArrowRight') { go(idx - 1); }
    });
    render();
  }
})();

(function () {
  'use strict';
  /* ---------- rule tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.rtab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.rpanel'));
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
      panels.forEach(function (p) { p.classList.toggle('on', p.id === t.getAttribute('aria-controls')); });
    });
  });

  /* ---------- mechanism chooser ---------- */
  var MECHS = window.MECHS || [];
  var needs = Array.prototype.slice.call(document.querySelectorAll('.need'));
  var out = {
    name: document.getElementById('mName'),
    why: document.getElementById('mWhy'),
    first: document.getElementById('mFirst'),
    transfer: document.getElementById('mTransfer'),
    best: document.getElementById('mBest'),
    cost: document.getElementById('mCost')
  };
  function pick(i) {
    var m = MECHS[i];
    if (!m || !out.name) { return; }
    out.name.textContent = m.name;
    out.why.textContent = m.why;
    out.first.textContent = m.first;
    out.transfer.textContent = m.transfer;
    out.best.textContent = m.best;
    out.cost.textContent = m.cost;
    needs.forEach(function (n, j) { n.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
  }
  needs.forEach(function (n, i) { n.addEventListener('click', function () { pick(i); }); });
  if (needs.length) { pick(0); }
})();
