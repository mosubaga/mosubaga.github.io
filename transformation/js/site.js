/* Mathematical Transform Methods — site behaviour (navigation, math, disclosure, search).
   Every feature here is an enhancement: pages stay readable without JavaScript. */
(function () {
  'use strict';

  /* ---------- KaTeX: \( … \) inline, \[ … \] display ---------- */
  var MACROS = {
    '\\R': '\\mathbb{R}', '\\C': '\\mathbb{C}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}',
    '\\F': '\\mathcal{F}', '\\Lap': '\\mathcal{L}', '\\Zt': '\\mathcal{Z}',
    '\\dd': '\\,\\mathrm{d}', '\\e': '\\mathrm{e}', '\\ii': '\\mathrm{i}',
    '\\sinc': '\\operatorname{sinc}', '\\rect': '\\operatorname{rect}', '\\ROC': '\\operatorname{ROC}',
    '\\Res': '\\operatorname*{Res}', '\\abs': '\\left\\lvert #1 \\right\\rvert'
  };
  window.TMM_MACROS = MACROS;
  function renderMath(root) {
    if (!window.renderMathInElement) return;
    window.tmmMathErrors = window.tmmMathErrors || [];
    window.renderMathInElement(root, {
      delimiters: [
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false }
      ],
      macros: MACROS,
      throwOnError: false,
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
      ignoredClasses: ['no-math'],
      errorCallback: function (msg, err) { window.tmmMathErrors.push(String((err && err.message) || msg)); }
    });
    root.querySelectorAll('.katex-error').forEach(function (e) {
      window.tmmMathErrors.push(e.getAttribute('title') || e.textContent);
    });
  }
  window.TMM = { renderMath: renderMath };

  /* ---------- Main navigation ---------- */
  function setupNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('main-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        nav.classList.toggle('is-open', !open);
      });
    }
    var subToggles = document.querySelectorAll('.submenu-toggle');
    function setOpen(b, open) {
      b.setAttribute('aria-expanded', String(open));
      var sub = document.getElementById(b.getAttribute('aria-controls'));
      if (sub) sub.classList.toggle('is-open', open);
    }
    function closeAll(except) {
      subToggles.forEach(function (b) { if (b !== except) setOpen(b, false); });
    }
    subToggles.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = btn.getAttribute('aria-expanded') === 'true';
        closeAll(btn);
        setOpen(btn, !open);
      });
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.main-nav')) closeAll(null);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var openBtn = document.querySelector('.submenu-toggle[aria-expanded="true"]');
      if (openBtn) { closeAll(null); openBtn.focus(); }
    });
    // Close a dropdown when keyboard focus leaves it.
    document.querySelectorAll('.main-nav > ul > li').forEach(function (li) {
      li.addEventListener('focusout', function (e) {
        if (!li.contains(e.relatedTarget)) {
          var b = li.querySelector('.submenu-toggle');
          if (b && window.matchMedia('(min-width: 1101px)').matches) setOpen(b, false);
        }
      });
    });
    // Section sidebar: open on wide screens, collapsed on narrow ones (no-JS default is open).
    var side = document.querySelector('.section-nav details');
    if (side && window.matchMedia('(max-width: 900px)').matches) side.removeAttribute('open');
  }

  /* ---------- Open the hint/solution a link points at ---------- */
  function openTarget() {
    if (!location.hash) return;
    var el;
    try { el = document.querySelector(decodeURIComponent(location.hash)); } catch (e) { return; }
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    var parent = el.closest('details');
    while (parent) { parent.open = true; parent = parent.parentElement && parent.parentElement.closest('details'); }
    if (el.tagName === 'DETAILS') el.scrollIntoView();
  }

  /* ---------- Copy buttons for code ---------- */
  function setupCode() {
    document.querySelectorAll('.code-block').forEach(function (block) {
      var btn = block.querySelector('.copy-btn');
      var code = block.querySelector('code');
      if (!btn || !code) return;
      btn.hidden = false;
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(code.textContent).then(function () {
          btn.textContent = 'Copied';
          setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
        });
      });
    });
    if (window.hljs) document.querySelectorAll('pre code').forEach(function (c) { window.hljs.highlightElement(c); });
  }

  /* ---------- Filter boxes for long reference tables ---------- */
  function setupTableFilters() {
    document.querySelectorAll('[data-filter-table]').forEach(function (wrap) {
      var table = wrap.querySelector('table');
      if (!table) return;
      var label = document.createElement('label');
      label.className = 'table-filter';
      label.innerHTML = '<i class="fa-solid fa-filter" aria-hidden="true"></i><span class="visually-hidden">Filter rows of the table “' +
        (wrap.getAttribute('data-filter-table') || 'table') + '”</span>';
      var input = document.createElement('input');
      input.type = 'search';
      input.placeholder = 'Filter rows (e.g. sinc, ROC, step)…';
      label.appendChild(input);
      wrap.parentNode.insertBefore(label, wrap);
      var rows = Array.prototype.slice.call(table.tBodies[0] ? table.tBodies[0].rows : []);
      var texts = rows.map(function (r) {
        var alt = Array.prototype.map.call(r.querySelectorAll('annotation'), function (a) { return a.textContent; }).join(' ');
        return (r.textContent + ' ' + alt).toLowerCase();
      });
      input.addEventListener('input', function () {
        var q = input.value.trim().toLowerCase();
        rows.forEach(function (r, i) { r.hidden = q && texts[i].indexOf(q) === -1; });
      });
    });
  }

  /* ---------- Site search (search page only) ---------- */
  function setupSearch() {
    var box = document.getElementById('search-input');
    var out = document.getElementById('search-results');
    var status = document.getElementById('search-status');
    if (!box || !out || !window.TMM_SEARCH) return;
    var root = document.body.getAttribute('data-root') || './';
    var params = new URLSearchParams(location.search);
    box.value = params.get('q') || '';
    function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function run() {
      var q = box.value.trim().toLowerCase();
      out.innerHTML = '';
      if (!q) { status.textContent = 'Type a word or phrase, e.g. “Gibbs”, “region of convergence”, “partial fractions”.'; return; }
      var terms = q.split(/\s+/).filter(Boolean);
      var hits = [];
      window.TMM_SEARCH.forEach(function (p) {
        var title = p.t.toLowerCase(), body = p.b.toLowerCase(), heads = p.h.toLowerCase();
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var w = terms[i];
          var s = (title.indexOf(w) > -1 ? 12 : 0) + (heads.indexOf(w) > -1 ? 5 : 0) + (p.d.toLowerCase().indexOf(w) > -1 ? 3 : 0);
          var n = body.split(w).length - 1;
          s += Math.min(n, 10);
          if (!s) return;
          score += s;
        }
        hits.push({ p: p, score: score });
      });
      hits.sort(function (a, b) { return b.score - a.score; });
      status.textContent = hits.length ? hits.length + ' page' + (hits.length > 1 ? 's' : '') + ' found.' : 'No pages matched. Try a shorter or more general word.';
      hits.slice(0, 40).forEach(function (h) {
        var p = h.p, body = p.b, low = body.toLowerCase(), at = low.indexOf(terms[0]);
        var snip = at > -1 ? (at > 80 ? '…' : '') + body.slice(Math.max(0, at - 80), at + 160) + '…' : p.d;
        var html = esc(snip);
        terms.forEach(function (w) {
          html = html.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>');
        });
        var li = document.createElement('li');
        li.innerHTML = '<div class="where">' + esc(p.s) + '</div><a href="' + root + p.u + '">' + esc(p.t) + '</a><p>' + html + '</p>';
        out.appendChild(li);
      });
    }
    box.addEventListener('input', run);
    run();
  }

  function init() {
    setupNav();
    renderMath(document.querySelector('main') || document.body);
    setupCode();
    setupTableFilters();
    setupSearch();
    openTarget();
    window.addEventListener('hashchange', openTarget);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
