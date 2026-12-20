(function () {
  if (window.__developerHcrDateTimeInstalled) return;
  window.__developerHcrDateTimeInstalled = true;

  const bar = document.createElement('div');
  bar.id = 'developerhcr-date-time';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');

  const style = document.createElement('style');
  style.textContent = `
    :root { --developerhcr-date-time-height: 58px; }
    #developerhcr-date-time {
      box-sizing: border-box;
      position: fixed;
      inset: 0 0 auto 0;
      z-index: 2147483647;
      height: var(--developerhcr-date-time-height);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px 14px;
      padding: 5px 12px;
      background: linear-gradient(90deg, #07131f, #10284a 48%, #07131f);
      border-bottom: 1px solid rgba(103, 232, 249, 0.55);
      color: #eef6ff;
      font: 600 12px/1.15 Arial, Helvetica, sans-serif;
      letter-spacing: 0.04em;
      text-align: center;
      flex-wrap: wrap;
    }
    #developerhcr-date-time .hcr-time-now { color: #67e8f9; }
    #developerhcr-date-time .hcr-time-countdown { color: #67e8f9; font-weight: 800; font-variant-numeric: tabular-nums; }
    #developerhcr-date-time .hcr-time-release { color: #eef6ff; }
    #developerhcr-date-time button {
      border: 1px solid rgba(148,163,184,.28);
      background: transparent;
      color: inherit;
      border-radius: 999px;
      padding: 3px 9px;
      cursor: pointer;
      font: inherit;
    }
    #developerhcr-date-time-details {
      position: fixed;
      top: var(--developerhcr-date-time-height);
      left: 50%;
      z-index: 2147483646;
      transform: translateX(-50%);
      max-width: min(760px, calc(100% - 2rem));
      display: none;
      padding: .55rem .8rem;
      border: 1px solid rgba(103,232,249,.35);
      border-radius: 0 0 12px 12px;
      background: #07131f;
      color: #9fb7c8;
      font: 600 12px/1.4 Arial, Helvetica, sans-serif;
      text-align: center;
    }
    #developerhcr-date-time-details.open { display:block; }
    @media (max-width: 720px) {
      :root { --developerhcr-date-time-height: 88px; }
      #developerhcr-date-time { gap: 3px 8px; align-content: center; font-size: 10px; }
    }
    body { padding-top: var(--developerhcr-date-time-height) !important; }
    html { scroll-padding-top: var(--developerhcr-date-time-height); }
  `;
  document.head.append(style);
  document.body.append(bar);
  const details = document.createElement('div');
  details.id = 'developerhcr-date-time-details';
  details.textContent = 'The countdown targets 5 Jan 2027 at 00:00 UTC. This date is not guaranteed; features may ship progressively.';
  document.body.append(details);

  const formatter = new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  const releaseTarget = Date.parse('2027-01-05T00:00:00Z');

  function update() {
    const now = new Date();
    const remaining = Math.max(0, releaseTarget - now.getTime());
    const totalSeconds = Math.floor(remaining / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const release = bar.querySelector('.hcr-time-release');
    const countdown = bar.querySelector('.hcr-time-countdown');
    const nowLabel = bar.querySelector('.hcr-time-now');
    if (release) {
      countdown.textContent = days + 'd ' + hours + 'h ' + minutes + 'm ' + seconds + 's';
      nowLabel.textContent = 'Now: ' + formatter.format(now);
    } else {
      bar.replaceChildren();
      const releaseNode = document.createElement('strong');
      releaseNode.className = 'hcr-time-release';
      releaseNode.textContent = 'Full update: 5 Jan 2027 (not guaranteed)';
      const countdownNode = document.createElement('span');
      countdownNode.className = 'hcr-time-countdown';
      countdownNode.textContent = days + 'd ' + hours + 'h ' + minutes + 'm ' + seconds + 's';
      const nowNode = document.createElement('span');
      nowNode.className = 'hcr-time-now';
      nowNode.textContent = 'Now: ' + formatter.format(now);
      const detailsButton = document.createElement('button');
      detailsButton.type = 'button';
      detailsButton.textContent = 'More details';
      detailsButton.setAttribute('aria-expanded', 'false');
      detailsButton.addEventListener('click', () => {
        const open = details.classList.toggle('open');
        detailsButton.setAttribute('aria-expanded', String(open));
      });
      bar.append(releaseNode, countdownNode, nowNode, detailsButton);
    }
  }

  document.querySelectorAll('header').forEach((header) => {
    const position = window.getComputedStyle(header).position;
    if (position === 'fixed' || position === 'sticky') {
      header.style.top = 'var(--developerhcr-date-time-height)';
      if (Number.parseInt(window.getComputedStyle(header).zIndex, 10) >= 2147483647) {
        header.style.zIndex = '2147483646';
      }
    }
  });

  update();
  window.setInterval(update, 1000);
})();
