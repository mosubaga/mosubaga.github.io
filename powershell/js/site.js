/* Windows PowerShell Tutorial — site behaviour:
   layout and menu, header height, code highlighting, copy buttons,
   scrollable regions, search. */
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

  /* ---------- Layout and menu ----------
     Wide screens show the page list as a sidebar. Narrow screens make it a native
     popover (popover="auto") that the Menu button opens with popovertarget; the
     browser handles Escape, clicking outside and focus order. */
  var WIDE = window.matchMedia('(min-width: 1001px)');
  var hasPopover = Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');

  function syncLayout() {
    var menu = document.getElementById('site-menu');
    var wide = WIDE.matches;
    document.documentElement.classList.toggle('is-wide', wide);
    if (!menu) return;
    // Use setAttribute/removeAttribute, not the popover property
    if (wide) {
      menu.removeAttribute('popover');
      menu.classList.remove('is-open');
    } else if (!menu.hasAttribute('popover')) {
      menu.setAttribute('popover', 'auto');
    }
    syncHeaderHeight();
  }

  // Browsers without the Popover API: a small disclosure fallback
  function setupMenuFallback() {
    if (hasPopover) return;
    var btn = document.querySelector('.menu-toggle');
    var menu = document.getElementById('site-menu');
    if (!btn || !menu) return;
    btn.setAttribute('aria-expanded', 'false');
    function setOpen(open, returnFocus) {
      menu.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (!open && returnFocus) btn.focus();
    }
    btn.addEventListener('click', function () { setOpen(!menu.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false, true);
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('is-open') && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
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

  /* ---------- Scrollable code blocks and tables ----------
     Only a block that actually scrolls becomes a named, keyboard-focusable region. */
  function syncScrollRegion(el) {
    var label = (el.classList.contains('table-wrap') ? el : el.parentNode).getAttribute('data-label');
    if (el.scrollWidth > el.clientWidth + 1) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'region');
      if (label) el.setAttribute('aria-label', label);
    } else if (el !== document.activeElement) {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
      el.removeAttribute('aria-label');
    }
  }
  function setupScrollRegions() {
    var els = Array.prototype.slice.call(document.querySelectorAll('.code-example > pre, .table-wrap'));
    function all() { els.forEach(syncScrollRegion); }
    all();
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function (entries) {
        entries.forEach(function (entry) { syncScrollRegion(entry.target); });
      });
      els.forEach(function (el) { ro.observe(el); });
    } else {
      window.addEventListener('resize', all);
    }
    // Web fonts change text width without resizing the box
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  }

  /* ---------- Copy buttons ----------
     Each button names the block it copies, uses Invoker Commands (command="--copy")
     where supported, and reports the result in a role="status" bubble beside it. */
  var timers = new WeakMap();
  var lastMessage = '';

  function report(button, ok) {
    var tip = button.nextElementSibling;
    clearTimeout(timers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    var message = ok ? 'Copied' : 'Copy failed: press Ctrl+C';
    // VoiceOver skips a repeat of the same message; a no-break space makes it differ
    if (message === lastMessage) message += '\u00A0';
    lastMessage = message;
    tip.textContent = '';
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(function () { tip.textContent = message; });
    timers.set(button, setTimeout(function () {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      tip.textContent = '';
    }, 2000));
  }

  function selectText(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function copy(button, target) {
    var text = target.innerText.replace(/\n$/, '');
    if (!text) return;
    var write = navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error('no clipboard'));
    write.then(function () { report(button, true); }, function () {
      // Leave the code selected so the reader can copy it with the keyboard
      selectText(target);
      report(button, false);
    });
  }

  function addCopyButtons() {
    var n = 0;
    document.querySelectorAll('.code-example').forEach(function (block) {
      var code = block.querySelector('pre > code');
      if (!code || block.querySelector('.copy')) return;
      if (!code.id) code.id = 'code-' + (++n);
      var label = block.getAttribute('data-label') || 'code example';

      var wrap = document.createElement('span');
      wrap.className = 'copy';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.setAttribute('command', '--copy');
      btn.setAttribute('commandfor', code.id);
      // Visible text "Copy" starts the accessible name; the hidden part says what is copied
      btn.innerHTML = '<span class="icon i-copy" aria-hidden="true"></span><span>Copy</span>' +
        '<span class="visually-hidden"> ' + escapeHtml(label) + '</span>';
      var tip = document.createElement('span');
      tip.className = 'copy-tip';
      tip.setAttribute('role', 'status');
      wrap.appendChild(btn);
      wrap.appendChild(tip);
      block.insertBefore(wrap, block.firstChild);
    });

    if ('CommandEvent' in window) {
      // command events do not bubble: listen in the capture phase
      document.addEventListener('command', function (e) {
        if (e.command === '--copy') copy(e.source, e.target);
      }, true);
    } else {
      document.addEventListener('click', function (e) {
        if (e.defaultPrevented) return;
        var b = e.target.closest('button[command="--copy"]');
        if (!b) return;
        var target = document.getElementById(b.getAttribute('commandfor'));
        if (target) copy(b, target);
      });
    }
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
    syncLayout();
    if (WIDE.addEventListener) WIDE.addEventListener('change', syncLayout);
    window.addEventListener('resize', syncHeaderHeight);
    setupMenuFallback();
    highlight();
    addCopyButtons();
    setupScrollRegions();
    setupSearch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
