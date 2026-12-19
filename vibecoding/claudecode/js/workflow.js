// Animates the 4-stage Claude Code workflow loop and renders the detail cards.
document.addEventListener('DOMContentLoaded', () => {
  const stages = Array.from(document.querySelectorAll('#loop .stage-card'));
  const detailEl = document.getElementById('loop-detail');
  if (!stages.length) return;

  const details = [
    {
      title: 'Context',
      icon: 'fa-folder-open',
      badge: 'badge-lavender',
      cls: 'lavender',
      body: 'Share the files, tests, docs, and constraints that matter. A CLAUDE.md file, a linked ticket, or an open test file all count as context.',
      example: 'Read src/auth/session.ts and the three tests in session.test.ts before changing anything.'
    },
    {
      title: 'Prompting',
      icon: 'fa-keyboard',
      badge: 'badge-pink',
      cls: 'pink',
      body: 'Ask for one clear, scoped change at a time. Specific beats clever — name the file, the function, and the symptom.',
      example: 'The session cookie expires 1 hour early. Fix the TTL calculation in createSession(), nothing else.'
    },
    {
      title: 'Verification',
      icon: 'fa-circle-check',
      badge: 'badge-ice',
      cls: 'ice',
      body: 'Have Claude Code run the real build, test, or lint command. Verified output beats a confident-sounding summary every time.',
      example: 'Run npm test -- session.test.ts and show me the output before we move on.'
    },
    {
      title: 'Iterating',
      icon: 'fa-bug',
      badge: 'badge-lavender',
      cls: 'lavender',
      body: 'Feed the actual terminal output — stack trace, failing assertion, type error — back in as the next prompt\'s context.',
      example: 'That failed with "Cannot read property \'exp\' of undefined" at line 42. Here\'s the full stack trace: ...'
    }
  ];

  detailEl.innerHTML = details.map((d, i) => `
    <div class="card ${d.cls}" data-detail="${i}">
      <span class="badge ${d.badge}"><i class="fa-solid ${d.icon}" aria-hidden="true"></i>Stage ${i + 1}</span>
      <h3><i class="fa-solid ${d.icon}" aria-hidden="true"></i>${d.title}</h3>
      <p>${d.body}</p>
      <p class="muted" style="font-family:var(--font-mono);font-size:0.8rem;">"${d.example}"</p>
    </div>
  `).join('');

  const detailCards = Array.from(detailEl.querySelectorAll('[data-detail]'));
  const stageButtons = stages.map((s) => s.querySelector('.stage-btn'));
  const toggleBtn = document.getElementById('loop-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer = null;
  // Auto-play is opt-out: off by default for reduced-motion users, and any
  // manual stage selection or the pause button stops it.
  let playing = !reducedMotion.matches;

  function setActive(index) {
    stages.forEach((s, i) => s.classList.toggle('active', i === index));
    stageButtons.forEach((b, i) => b && b.setAttribute('aria-pressed', String(i === index)));
    detailCards.forEach((c, i) => c.classList.toggle('is-current', i === index));
    current = index;
  }

  function advance() {
    setActive((current + 1) % stages.length);
  }

  function stopTimer() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function syncTimer() {
    stopTimer();
    if (playing && !document.hidden) timer = setInterval(advance, 2600);
  }

  function setPlaying(value) {
    playing = value;
    if (toggleBtn) {
      toggleBtn.querySelector('span').textContent = playing ? 'Pause auto-play' : 'Play auto-play';
      const icon = toggleBtn.querySelector('i');
      icon.classList.toggle('fa-pause', playing);
      icon.classList.toggle('fa-play', !playing);
    }
    syncTimer();
  }

  stageButtons.forEach((btn, i) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      setActive(i);
      setPlaying(false);
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => setPlaying(!playing));
  }

  setActive(0);
  setPlaying(playing);

  document.addEventListener('visibilitychange', syncTimer);
});
