document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.yume-copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pre = btn.closest('.yume-code').querySelector('pre');
      navigator.clipboard.writeText(pre.textContent.trim()).then(() => {
        const original = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = original;
        }, 1500);
      });
    });
  });

  const yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});
