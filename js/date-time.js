(function () {
  if (window.__developerHcrDateTimeInstalled) return;
  window.__developerHcrDateTimeInstalled = true;

  const bar = document.createElement('div');
  bar.id = 'developerhcr-date-time';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');

  const style = document.createElement('style');
  style.textContent = `
    :root { --developerhcr-date-time-height: 34px; }
    #developerhcr-date-time {
      position: fixed;
      inset: 0 0 auto 0;
      z-index: 2147483647;
      height: var(--developerhcr-date-time-height);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 12px;
      background: #07131f;
      border-bottom: 1px solid rgba(103, 232, 249, 0.35);
      color: #eef6ff;
      font: 600 12px/1 Arial, Helvetica, sans-serif;
      letter-spacing: 0.04em;
      text-align: center;
      white-space: nowrap;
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

  function update() {
    bar.textContent = formatter.format(new Date());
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
