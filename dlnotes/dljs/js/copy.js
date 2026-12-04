document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('pre > code').forEach((code, index) => {
    code.id ||= `code-snippet-${index + 1}`;

    const actions = document.createElement('div');
    actions.className = 'snippet-actions';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'utility-button copy-btn';
    button.textContent = 'Copy code';
    button.setAttribute('command', '--copy');
    button.setAttribute('commandfor', code.id);

    const status = document.createElement('span');
    status.className = 'snippet-status';
    status.setAttribute('role', 'status');
    actions.append(status, button);
    code.parentElement.before(actions);

    let resetStatus;
    let copyAttempt = 0;

    async function copy() {
      const attempt = ++copyAttempt;
      clearTimeout(resetStatus);
      status.textContent = '';

      let message;
      try {
        await navigator.clipboard.writeText(code.textContent);
        message = 'Copied!';
      } catch {
        message = 'Copy failed. Select the code to copy it manually.';
      }

      if (attempt !== copyAttempt) return;
      status.textContent = message;
      resetStatus = setTimeout(() => {
        status.textContent = '';
      }, 5000);
    }

    if ('CommandEvent' in window) {
      code.addEventListener('command', event => {
        if (event.command === '--copy') copy();
      });
    } else {
      button.addEventListener('click', copy);
    }
  });
});
