document.addEventListener('DOMContentLoaded', () => {
  // Copy-to-clipboard buttons. One polite live region announces the result,
  // the button label gives the same feedback visually.
  const copyStatus = document.createElement('p');
  copyStatus.className = 'visually-hidden';
  copyStatus.setAttribute('role', 'status');
  document.body.append(copyStatus);
  const copyTimers = new WeakMap();
  const reportCopy = (btn, ok, original) => {
    clearTimeout(copyTimers.get(btn));
    btn.textContent = ok ? 'Copied' : 'Press ⌘/Ctrl+C';
    btn.classList.toggle('copied', ok);
    copyStatus.textContent = ok ? 'Copied to clipboard.' : 'Copy failed. The text is selected; press Command or Control plus C.';
    copyTimers.set(btn, setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove('copied');
      copyStatus.textContent = '';
    }, 2000));
  };
  document.querySelectorAll('.yume-copy-btn').forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener('click', async () => {
      const pre = btn.closest('.yume-code').querySelector('pre');
      try {
        await navigator.clipboard.writeText(pre.textContent.trim());
        reportCopy(btn, true, original);
      } catch (err) {
        window.getSelection().selectAllChildren(pre);
        reportCopy(btn, false, original);
      }
    });
  });

  const yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});
