(() => {
  // Icons for the framework pages' .fw-nav links (the main pages ship icons in their HTML).
  const NAV_ICONS = {
    'index.html': 'fa-house',
    'reacthooks.html': 'fa-atom',
    'redux.html': 'fa-database',
    'playwright.html': 'fa-vial',
  };

  const MOTION_KEY = 'sweet-ts-js:motion-paused';

  function fileNameFromHref(href) {
    return (href || '').split('/').pop().split(/[?#]/)[0];
  }

  function addNavIcons() {
    document.querySelectorAll('.fw-nav a').forEach((link) => {
      if (link.querySelector('i')) return;
      const icon = NAV_ICONS[fileNameFromHref(link.getAttribute('href'))];
      if (!icon) return;
      const i = document.createElement('i');
      i.className = `fa-solid ${icon}`;
      i.setAttribute('aria-hidden', 'true');
      link.prepend(i, ' ');
    });
  }

  // Collapse the primary nav into a popover only when its links do not fit on one row.
  function initResponsiveNav() {
    const header = document.querySelector('.site-header');
    const inner = header?.querySelector('.header-inner');
    const menu = header?.querySelector('.site-menu');
    if (!header || !inner || !menu) return;

    // Without the Popover API, show the links inline and let them wrap.
    if (!Object.hasOwn(HTMLElement.prototype, 'popover') || !('ResizeObserver' in window)) {
      menu.removeAttribute('popover');
      header.classList.add('is-wide');
      return;
    }

    let lastWidth = 0;

    const update = () => {
      const width = header.clientWidth;
      const isWide = header.classList.contains('is-wide');
      // While collapsed, only re-measure when the header grew; shrinking cannot make it fit.
      if (!isWide && width <= lastWidth) {
        lastWidth = width;
        return;
      }
      lastWidth = width;

      const wasOpen = menu.matches(':popover-open');
      if (wasOpen) menu.hidePopover();

      header.classList.add('is-measuring', 'is-wide');
      const fits = inner.scrollWidth <= inner.clientWidth;
      header.classList.toggle('is-wide', fits);

      if (fits) {
        menu.removeAttribute('popover');
      } else {
        menu.setAttribute('popover', 'auto');
        if (wasOpen) menu.showPopover();
      }

      requestAnimationFrame(() => header.classList.remove('is-measuring'));
    };

    const observer = new ResizeObserver(update);
    observer.observe(header);
    observer.observe(menu);
  }

  function highlightCode() {
    if (window.hljs) window.hljs.highlightAll();
  }

  function fallbackCopy(code) {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand('copy');
    selection.removeAllRanges();
  }

  function setCopyLabel(button, copied) {
    button.classList.toggle('copied', copied);
    button.innerHTML = copied
      ? '<i class="fa-solid fa-check" aria-hidden="true"></i><span>Copied!</span>'
      : '<i class="fa-solid fa-copy" aria-hidden="true"></i><span>Copy</span>';
  }

  function addCopyButtons() {
    document.querySelectorAll('pre').forEach((pre) => {
      const code = pre.querySelector('code');
      if (!code || pre.dataset.copyReady) return;
      pre.dataset.copyReady = 'true';
      pre.classList.add('has-copy-btn');

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy-btn';
      button.setAttribute('aria-label', 'Copy code to clipboard');
      setCopyLabel(button, false);

      button.addEventListener('click', async () => {
        const text = code.textContent.replace(/\n+$/, '');
        try {
          await navigator.clipboard.writeText(text);
        } catch (err) {
          fallbackCopy(code);
        }

        setCopyLabel(button, true);
        window.clearTimeout(Number(button.dataset.resetTimer));
        button.dataset.resetTimer = window.setTimeout(() => setCopyLabel(button, false), 1800);
      });

      pre.appendChild(button);
    });
  }

  // Show "back to top" once the top of the page has scrolled out of view.
  // An IntersectionObserver on a sentinel avoids running code on every scroll event.
  function addBackToTop() {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'back-to-top';
    button.setAttribute('aria-label', 'Back to top');
    button.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
    document.body.appendChild(button);

    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:400px;pointer-events:none;visibility:hidden';
    document.body.prepend(sentinel);

    const setVisible = (visible) => {
      // If the hidden button still has keyboard focus, hand focus to the page content.
      if (!visible && document.activeElement === button) {
        const target = document.querySelector('main') || document.body;
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
      button.classList.toggle('visible', visible);
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting)).observe(sentinel);
    } else {
      setVisible(true);
    }

    button.addEventListener('click', () => {
      const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    });
  }

  function readMotionPaused() {
    try {
      return localStorage.getItem(MOTION_KEY) === 'true';
    } catch (err) {
      return false;
    }
  }

  function saveMotionPaused(paused) {
    try {
      localStorage.setItem(MOTION_KEY, String(paused));
    } catch (err) {
      // Storage can be unavailable (private mode); the toggle still works for this page.
    }
  }

  // WCAG 2.2.2: visitors can stop the decorative background animations.
  function initMotionToggle() {
    const root = document.documentElement;
    root.classList.toggle('motion-paused', readMotionPaused());

    const button = document.querySelector('.motion-toggle');
    if (!button) return;

    const render = () => {
      const paused = root.classList.contains('motion-paused');
      button.innerHTML = paused
        ? '<i class="fa-solid fa-play" aria-hidden="true"></i> Play animations'
        : '<i class="fa-solid fa-pause" aria-hidden="true"></i> Pause animations';
    };

    button.addEventListener('click', () => {
      const paused = !root.classList.contains('motion-paused');
      root.classList.toggle('motion-paused', paused);
      saveMotionPaused(paused);
      render();
    });

    render();
    button.hidden = false;
  }

  function init() {
    initMotionToggle();
    initResponsiveNav();
    addNavIcons();
    highlightCode();
    addCopyButtons();
    addBackToTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
