(function () {
  if (window.__developerHcrDateTimeInstalled) return;
  window.__developerHcrDateTimeInstalled = true;

  const bar = document.createElement('div');
  bar.id = 'developerhcr-date-time';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');

  const style = document.createElement('style');
  style.textContent = `
    :root { --developerhcr-date-time-height: 54px; }
    #developerhcr-date-time {
      position: fixed;
      inset: 0 0 auto 0;
      z-index: 2147483647;
      min-height: var(--developerhcr-date-time-height);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding: 5px 12px;
      background: linear-gradient(90deg, #07131f, #10284a 48%, #07131f);
      border-bottom: 1px solid rgba(103, 232, 249, 0.55);
      color: #eef6ff;
      font: 600 12px/1 Arial, Helvetica, sans-serif;
      letter-spacing: 0.04em;
      text-align: center;
      flex-wrap: wrap;
    }
    #developerhcr-date-time .hcr-time-now { color: #67e8f9; }
    #developerhcr-date-time .hcr-time-countdown { color: #f59e0b; }
    #developerhcr-date-time .hcr-time-release { color: #c4b5fd; }
    @media (max-width: 720px) {
      :root { --developerhcr-date-time-height: 74px; }
      #developerhcr-date-time { gap: 4px 10px; align-content: center; font-size: 10px; }
    }
    body { padding-top: var(--developerhcr-date-time-height) !important; }
    html { scroll-padding-top: var(--developerhcr-date-time-height); }
  `;
  document.head.append(style);
  document.body.append(bar);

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
    bar.innerHTML =
      '<span class="hcr-time-release">Full release: 5 Jan 2027, 00:00 UTC</span>' +
      '<span class="hcr-time-countdown">Countdown: ' + days + 'd ' + hours + 'h ' + minutes + 'm ' + seconds + 's</span>' +
      '<span class="hcr-time-now">Now: ' + formatter.format(now) + '</span>';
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
