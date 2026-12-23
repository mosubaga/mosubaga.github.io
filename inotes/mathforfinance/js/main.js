/* Math for Finance — shared site script.
 *
 * Loaded in <head> without `defer` so the `js` class is set before the page
 * paints (this hides the mobile menu only when the script can also open it).
 * Everything else waits for DOMContentLoaded, which runs after the deferred
 * KaTeX and Prism scripts have executed.
 *
 * Features
 *   - Mobile navigation toggle (visible state + aria-expanded + label)
 *   - "Copy" buttons on Python code blocks
 *   - Contents panel kept open on desktop widths
 *   - Math rendering with KaTeX auto-render, when the CDN script loaded
 */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  var DESKTOP_QUERY = "(min-width: 64rem)";

  /* ---------- Mobile navigation ---------- */

  function setupMenu() {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("site-navigation");
    if (!toggle || !nav) return;

    var label = toggle.querySelector(".menu-toggle-text");

    function setOpen(open, options) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      if (label) label.textContent = open ? "Close" : "Menu";
      if (!open && options && options.returnFocus) toggle.focus();
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false, { returnFocus: true });
      }
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setOpen(false);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    var desktop = window.matchMedia(DESKTOP_QUERY);
    var onChange = function () { if (desktop.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);

    setOpen(false);
  }

  /* ---------- Copy buttons for code blocks ---------- */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback for file:// previews and older browsers
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
      } catch (error) {
        reject(error);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  function makeIcon(name) {
    var icon = document.createElement("i");
    icon.className = "fa-solid " + name;
    icon.setAttribute("aria-hidden", "true");
    return icon;
  }

  function setupCopyButtons() {
    var blocks = document.querySelectorAll(".code-block");
    blocks.forEach(function (block) {
      var toolbar = block.querySelector(".code-toolbar");
      var code = block.querySelector("pre.source code, pre code");
      if (!toolbar || !code) return;

      var button = document.createElement("button");
      button.type = "button";
      button.className = "copy-btn";
      var text = document.createElement("span");
      text.textContent = "Copy";
      button.append(makeIcon("fa-copy"), text);
      button.setAttribute("aria-label", "Copy Python code");

      var status = document.createElement("span");
      status.className = "visually-hidden";
      status.setAttribute("role", "status");

      var resetTimer;
      button.addEventListener("click", function () {
        copyText(code.textContent).then(function () {
          text.textContent = "Copied";
          status.textContent = "Code copied to clipboard";
        }, function () {
          text.textContent = "Copy failed";
          status.textContent = "Could not copy. Select the code and copy it manually.";
        }).finally(function () {
          clearTimeout(resetTimer);
          resetTimer = setTimeout(function () {
            text.textContent = "Copy";
            status.textContent = "";
          }, 2000);
        });
      });

      toolbar.append(button, status);
    });
  }

  /* ---------- Contents panel: always open on desktop ---------- */

  function setupToc() {
    var toc = document.querySelector("details.toc");
    if (!toc) return;
    var desktop = window.matchMedia(DESKTOP_QUERY);
    var sync = function () { if (desktop.matches) toc.open = true; };
    toc.open = desktop.matches;   // collapsed on small screens, open on desktop
    if (desktop.addEventListener) desktop.addEventListener("change", sync);
    toc.addEventListener("toggle", sync);

    // On mobile, close the panel after choosing a section
    toc.addEventListener("click", function (event) {
      if (event.target.closest("a") && !desktop.matches) toc.open = false;
    });
  }

  /* ---------- Math rendering ---------- */

  function renderMath() {
    if (typeof window.renderMathInElement !== "function") return; // CDN unavailable: TeX source stays readable
    var target = document.querySelector("main") || document.body;
    window.renderMathInElement(target, {
      delimiters: [
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
      throwOnError: false
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupMenu();
    setupCopyButtons();
    setupToc();
    renderMath();
  });
})();
