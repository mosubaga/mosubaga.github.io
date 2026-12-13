/* Windows PowerShell Tutorial — site behaviour:
   menu toggle, header height, code highlighting, copy buttons, search. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---------- Header height (used for sticky offsets) ---------- */
  function syncHeaderHeight() {
    var header = document.querySelector('.yk-header');
    if (header) {
      document.documentElement.style.setProperty('--ps-header-h', header.offsetHeight + 'px');
    }
  }

  /* ---------- Mobile menu ---------- */
  function setupMenu() {
    var btn = document.querySelector('.menu-toggle');
    var nav = document.getElementById('sidebar');
    if (!btn || !nav) return;

    function close(returnFocus) {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      if (returnFocus) btn.focus();
    }
    btn.addEventListener('click', function () {
      var open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        var current = nav.querySelector('[aria-current="page"]') || nav.querySelector('a');
        if (current) current.focus();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) close(true);
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) close(false);
    });
  }

  /* ---------- Syntax highlighting ---------- */
  function highlight() {
    if (!window.hljs) return;
    document.querySelectorAll('pre code').forEach(function (el) {
      if (el.classList.contains('language-plaintext')) return;
      if (el.classList.contains('language-cmd')) el.classList.replace('language-cmd', 'language-dos');
      window.hljs.highlightElement(el);
    });
  }

  /* ---------- Copy buttons ---------- */
  function addCopyButtons() {
    document.querySelectorAll('.code-example').forEach(function (block) {
      if (block.querySelector('.copy-btn')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i><span>Copy</span>';
      btn.setAttribute('aria-label', 'Copy code to clipboard');
      block.appendChild(btn);

      btn.addEventListener('click', function () {
        var code = block.querySelector('code');
        var text = code ? code.innerText : block.innerText;
        var label = btn.querySelector('span');
        function done(ok) {
          if (!ok && code) {
            // Leave the code selected so the reader can press Ctrl+C themselves
            var range = document.createRange();
            range.selectNodeContents(code);
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
          }
          btn.classList.toggle('copied', ok);
          label.textContent = ok ? 'Copied!' : 'Press Ctrl+C';
          setTimeout(function () { btn.classList.remove('copied'); label.textContent = 'Copy'; }, 2000);
        }
        function fallback() {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
          document.body.appendChild(ta);
          ta.select();
          var ok = false;
          try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
          document.body.removeChild(ta);
          done(ok);
        }
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
        } else {
          fallback();
        }
      });
    });
  }

  /* ---------- Search ---------- */
  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function setupSearch() {
    var input = document.getElementById('search-input');
    var box = document.getElementById('search-results');
    var status = document.getElementById('search-status');
    var data = window.PS_SEARCH_INDEX || [];
    if (!input || !box) return;

    function snippet(text, terms) {
      var lower = text.toLowerCase();
      var pos = -1;
      for (var i = 0; i < terms.length && pos < 0; i++) pos = lower.indexOf(terms[i]);
      var start = Math.max(0, pos - 50);
      var s = (start > 0 ? '…' : '') + text.slice(start, start + 150) + (text.length > start + 150 ? '…' : '');
      return mark(s, terms);
    }
    function mark(s, terms) {
      var out = escapeHtml(s);
      terms.forEach(function (t) {
        if (t.length < 2) return;
        out = out.replace(new RegExp('(' + escapeRe(escapeHtml(t)) + ')', 'gi'), '<mark>$1</mark>');
      });
      return out;
    }

    function run() {
      var q = input.value.trim().toLowerCase();
      if (q.length < 2) { hide(); status.textContent = ''; return; }
      var terms = q.split(/\s+/).filter(Boolean);
      var results = [];
      data.forEach(function (e) {
        var head = e.h.toLowerCase();
        var title = e.t.toLowerCase();
        var body = e.x.toLowerCase();
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var t = terms[i];
          var s = 0;
          if (head.indexOf(t) >= 0) s += 10;
          if (title.indexOf(t) >= 0) s += 4;
          if (body.indexOf(t) >= 0) s += 2;
          if (!s) return;          // every term must match somewhere
          score += s;
        }
        if (head === q) score += 20;
        results.push({ e: e, score: score });
      });
      results.sort(function (a, b) { return b.score - a.score; });
      results = results.slice(0, 12);

      if (!results.length) {
        box.innerHTML = '<p class="sr-empty">No matches for “' + escapeHtml(input.value.trim()) + '”.</p>';
      } else {
        box.innerHTML = '<ul>' + results.map(function (r) {
          var e = r.e;
          var href = e.p + '.html' + (e.id ? '#' + e.id : '');
          return '<li><a href="' + href + '"><span class="sr-page">' + escapeHtml(e.t) + '</span>' +
            '<span class="sr-head">' + mark(e.h, terms) + '</span>' +
            '<span class="sr-snip">' + snippet(e.x, terms) + '</span></a></li>';
        }).join('') + '</ul>';
      }
      box.hidden = false;
      status.textContent = results.length + (results.length === 1 ? ' result' : ' results') +
        (results.length ? '. Press Down Arrow to browse.' : '.');
    }
    function hide() { box.hidden = true; }
    function links() { return Array.prototype.slice.call(box.querySelectorAll('a')); }

    var timer;
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
    input.addEventListener('focus', function () { if (input.value.trim().length >= 2) run(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { var l = links(); if (l.length) { e.preventDefault(); l[0].focus(); } }
      else if (e.key === 'Escape') { input.value = ''; hide(); status.textContent = ''; }
      else if (e.key === 'Enter') { var f = links()[0]; if (f) { e.preventDefault(); f.click(); } }
    });
    box.addEventListener('keydown', function (e) {
      var l = links();
      var i = l.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (i < l.length - 1) l[i + 1].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) l[i - 1].focus(); else input.focus(); }
      else if (e.key === 'Escape') { hide(); input.focus(); }
    });
    box.addEventListener('click', function (e) { if (e.target.closest('a')) hide(); });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.site-search')) hide();
    });
    document.addEventListener('keydown', function (e) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        input.focus();
      }
    });
  }

  function init() {
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
    setupMenu();
    highlight();
    addCopyButtons();
    setupSearch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
