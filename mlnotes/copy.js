/* Adds a "Copy" button to every code block (<pre><code>).
 *
 * The button is wired declaratively with Invoker Commands (command / commandfor)
 * and copies with the Async Clipboard API. Feedback goes into a sibling
 * role="status" bubble rather than into the button's own label: a button's
 * children are presentational, so a live region inside one is not reliably
 * announced, and swapping the label would also break "Label in Name".
 */
(function () {
  "use strict";

  /* ---------- copying ---------- */

  function textOf(target) {
    // innerText (unlike textContent) keeps the rendered line breaks.
    return (target.innerText || "").replace(/\s+$/, "");
  }

  async function copy(button, target) {
    var text = textOf(target);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      report(button, true);
    } catch (e) {
      // Clipboard access can be denied, and navigator.clipboard is absent
      // outside secure contexts. Both land here, so the failure is shown
      // and announced instead of failing silently.
      report(button, false);
    }
  }

  /* ---------- feedback: one element for sighted and screen reader users ---------- */

  var timers = new WeakMap();

  function report(button, ok) {
    var tip = button.nextElementSibling; // the role="status" bubble
    clearTimeout(timers.get(button));
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    tip.textContent = "";
    button.setAttribute(ok ? "data-copied" : "data-failed", "");
    // Write the message after the attribute swap so the live region
    // registers a change even on repeat clicks.
    requestAnimationFrame(function () {
      tip.textContent = ok ? "Copied" : "Copy failed";
    });
    timers.set(button, setTimeout(function () {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      tip.textContent = ""; // no stale "Copied" left for browse mode
    }, 2000));
  }

  /* ---------- markup ---------- */

  function init() {
    var blocks = document.querySelectorAll("pre > code");

    blocks.forEach(function (code, i) {
      var pre = code.parentElement;
      var wrap = pre.parentElement;

      if (!wrap || !wrap.classList.contains("code-block")) {
        wrap = document.createElement("div");
        wrap.className = "code-block";
        pre.parentNode.insertBefore(wrap, pre);
        wrap.appendChild(pre);
      }

      if (!code.id) code.id = "code-block-" + (i + 1);

      // Name each button after the block it copies: several bare "Copy"
      // buttons are indistinguishable to screen readers. The visible word
      // "Copy" stays first, so the visible label is part of the name.
      var context = pre.getAttribute("aria-label") || wrap.getAttribute("data-lang") || "code";
      var holder = document.createElement("span");
      holder.className = "copy";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Copy";
      btn.setAttribute("aria-label", "Copy " + context);
      btn.setAttribute("command", "--copy");
      btn.setAttribute("commandfor", code.id);

      var tip = document.createElement("span");
      tip.className = "copy-tip";
      tip.setAttribute("role", "status");

      holder.appendChild(btn);
      holder.appendChild(tip);
      wrap.appendChild(holder);
    });
  }

  /* ---------- wiring ---------- */

  if ("CommandEvent" in window) {
    // command events do not bubble, so listen in the capture phase.
    document.addEventListener("command", function (event) {
      if (event.command === "--copy") copy(event.source, event.target);
    }, true);
  } else {
    // Same markup, same copy(): a short progressive-enhancement fallback.
    document.addEventListener("click", function (event) {
      if (event.defaultPrevented) return;
      var btn = event.target.closest('button[command="--copy"]');
      if (!btn) return;
      var target = document.getElementById(btn.getAttribute("commandfor"));
      if (target) copy(btn, target);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
