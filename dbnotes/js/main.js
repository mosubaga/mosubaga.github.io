/* ============================================================
   DB Notes — site behaviour
   1. Copy button on every code block
   2. Mobile navigation drawer
   3. Color scheme toggle (system default + optional override)
   4. Search/filter boxes
   5. Highlight the current page in the sidebar
   No database connections — UI helpers only.
   ============================================================ */

(function () {
  "use strict";

  /* ----------------------------------------------------------
     1. Copy buttons
     Every <pre> is wrapped in a .code-block with a header bar
     showing the language (from data-lang) and a Copy button.
     The button names its target with Invoker Commands
     (command="--copy" commandfor="<pre id>"); a click fallback
     covers browsers without them.
     ---------------------------------------------------------- */
  function nearestHeading(el) {
    var found = "";
    var headings = document.querySelectorAll(".content h1, .content h2, .content h3, .content h4");
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) {
        found = headings[i].textContent.replace(/\s+/g, " ").trim();
      } else {
        break;
      }
    }
    return found;
  }

  function setupCopyButtons() {
    document.querySelectorAll("pre").forEach(function (pre, i) {
      if (!pre.id) pre.id = "code-" + (i + 1);
      var langName = pre.getAttribute("data-lang");

      var wrap = document.createElement("div");
      wrap.className = "code-block";

      var head = document.createElement("div");
      head.className = "code-head";

      var lang = document.createElement("span");
      lang.className = "code-lang";
      lang.textContent = langName || "code";
      head.appendChild(lang);

      var copyWrap = document.createElement("span");
      copyWrap.className = "copy";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Copy";
      btn.setAttribute("command", "--copy");
      btn.setAttribute("commandfor", pre.id);
      // Several bare "Copy" buttons are indistinguishable to screen
      // readers, so name what is being copied (starting with the
      // visible text, "Copy").
      var heading = nearestHeading(pre);
      btn.setAttribute(
        "aria-label",
        "Copy " + (langName ? langName + " " : "") + "code" + (heading ? " — " + heading : "")
      );
      copyWrap.appendChild(btn);

      // The bubble is the live region; it must sit outside the button.
      var tip = document.createElement("span");
      tip.className = "copy-tip";
      tip.setAttribute("role", "status");
      copyWrap.appendChild(tip);

      head.appendChild(copyWrap);

      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(head);
      wrap.appendChild(pre);
    });

    if ("CommandEvent" in window) {
      // `command` events do not bubble: listen in the capture phase.
      document.addEventListener("command", function (event) {
        if (event.command === "--copy") copy(event.source, event.target);
      }, true);
    } else {
      document.addEventListener("click", function (event) {
        if (event.defaultPrevented) return;
        var button = event.target.closest('button[command="--copy"]');
        if (!button) return;
        var target = document.getElementById(button.getAttribute("commandfor"));
        if (target) copy(button, target);
      });
    }
  }

  function copy(button, target) {
    var text = target.innerText.trim();
    if (!text) return;
    // The site is served over HTTPS, so the async Clipboard API is
    // always available; a rejection (permission denied) is reported.
    Promise.resolve()
      .then(function () { return navigator.clipboard.writeText(text); })
      .then(function () { report(button, true); }, function () { report(button, false); });
  }

  var timers = new WeakMap();
  var lastMessage = "";

  function report(button, ok) {
    var tip = button.nextElementSibling;
    clearTimeout(timers.get(button));
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    var message = ok ? "Copied" : "Copy failed";
    // VoiceOver skips a repeat of the same message; a no-break space
    // makes it differ without being read aloud.
    if (message === lastMessage) message += " ";
    lastMessage = message;
    tip.textContent = "";
    void button.offsetWidth; // restart the CSS transition
    button.setAttribute(ok ? "data-copied" : "data-failed", "");
    requestAnimationFrame(function () { tip.textContent = message; });
    timers.set(button, setTimeout(function () {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      tip.textContent = "";
    }, 1800));
  }

  /* ----------------------------------------------------------
     2. Mobile navigation drawer
     On narrow screens the sidebar becomes a popover="manual"
     dialog in the top layer. Because a popover is not modal,
     this code makes the rest of the page inert, handles Escape
     and outside clicks, and returns focus to the menu button.
     On wide screens it is a plain sidebar again.
     ---------------------------------------------------------- */
  function setupDrawer() {
    var toggle = document.getElementById("menuToggle");
    var drawer = document.getElementById("sidebar");
    var closeBtn = document.getElementById("drawerClose");
    if (!toggle || !drawer || !("showPopover" in HTMLElement.prototype)) return;

    var outside = [document.querySelector(".site-header"), document.querySelector(".content")];
    var mobile = window.matchMedia("(max-width: 880px)");

    function isOpen() {
      return drawer.hasAttribute("aria-modal");
    }

    function open() {
      drawer.showPopover();
      outside.forEach(function (el) { if (el) el.inert = true; });
      drawer.setAttribute("aria-modal", "true");
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("nav-open");
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function close(restoreFocus) {
      if (!isOpen()) return;
      drawer.hidePopover();
      outside.forEach(function (el) { if (el) el.inert = false; });
      drawer.removeAttribute("aria-modal");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
      if (restoreFocus !== false) toggle.focus();
    }

    function applyMode() {
      if (mobile.matches) {
        drawer.setAttribute("popover", "manual");
        drawer.setAttribute("role", "dialog");
      } else {
        close(false);
        drawer.removeAttribute("popover");
        drawer.removeAttribute("role");
      }
    }

    toggle.addEventListener("click", function () {
      if (isOpen()) close(); else open();
    });
    if (closeBtn) closeBtn.addEventListener("click", function () { close(); });

    // Clicks on the dimmed page (or the backdrop) close the drawer
    document.addEventListener("click", function (event) {
      if (!isOpen()) return;
      if (drawer.contains(event.target) || toggle.contains(event.target)) return;
      close();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) close();
    });

    // Following a link navigates away; just close without moving focus
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { close(false); });
    });

    mobile.addEventListener("change", applyMode);
    applyMode();
  }

  /* ----------------------------------------------------------
     3. Color scheme toggle
     The site follows the OS preference by default. The toggle
     switches to the opposite of what is rendered; if that equals
     the system preference the override is removed (back to
     "system"), otherwise it is stored. The inline script in
     <head> applies the stored value before first paint; CSS does
     the rest via <meta name="color-scheme">.
     ---------------------------------------------------------- */
  var SCHEME_KEY = "dbnotes-color-scheme";

  function setupTheme() {
    var btn = document.getElementById("themeToggle");
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (!btn || !meta) return;

    var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

    // The old toggle stored "light" on every switch back, which would
    // now pin light mode for good; drop that legacy key once.
    try { localStorage.removeItem("dbnotes-theme"); } catch (e) { /* storage blocked */ }

    function apply(value) {
      meta.content = value === "light" || value === "dark" ? value : "light dark";
    }

    btn.addEventListener("click", function () {
      var system = systemDark.matches ? "dark" : "light";
      var rendered = meta.content === "light" || meta.content === "dark" ? meta.content : system;
      var target = rendered === "dark" ? "light" : "dark";
      var override = target === system ? null : target;
      apply(override);
      try {
        if (override) localStorage.setItem(SCHEME_KEY, override);
        else localStorage.removeItem(SCHEME_KEY);
      } catch (e) { /* still applied for this page, just not persisted */ }
    });

    // Stay in sync with other open tabs
    window.addEventListener("storage", function (event) {
      if (event.key === SCHEME_KEY) apply(event.newValue);
    });
  }

  /* ----------------------------------------------------------
     4. Search / filter boxes
     An <input data-filter="#some-id"> hides rows (or list
     items) inside the target that do not match the query.
     ---------------------------------------------------------- */
  function setupFilters() {
    document.querySelectorAll("input[data-filter]").forEach(function (input) {
      var target = document.querySelector(input.getAttribute("data-filter"));
      if (!target) return;

      var items = target.querySelectorAll("tbody tr");
      if (items.length === 0) items = target.querySelectorAll("li");

      input.addEventListener("input", function () {
        var q = input.value.trim().toLowerCase();
        items.forEach(function (item) {
          var match = item.textContent.toLowerCase().indexOf(q) !== -1;
          item.style.display = q === "" || match ? "" : "none";
        });
      });
    });
  }

  /* ----------------------------------------------------------
     5. Highlight current page in the sidebar
     ---------------------------------------------------------- */
  function highlightNav() {
    var page = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".sidebar a").forEach(function (link) {
      if (link.getAttribute("href") === page) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupCopyButtons();
    setupDrawer();
    setupTheme();
    setupFilters();
    highlightNav();
  });
})();
