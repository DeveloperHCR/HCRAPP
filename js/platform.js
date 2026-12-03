(function () {
  const scriptUrl = document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : new URL('../js/platform.js', window.location.href).href;
  const assetUrl = (path) => new URL(path, scriptUrl);
  const stylesheetUrl = assetUrl('../assets/css/platform.css');

  if (!document.querySelector('link[href*="platform.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = stylesheetUrl.href;
    document.head.append(link);
  }

  const storage = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        return;
      }
    }
  };

  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  const inPages = window.location.pathname.includes('/pages/');
  const page = (file) => `${inPages ? '' : 'pages/'}${file}`;

  const nav = document.createElement('nav');
  nav.className = 'hcr-mobile-nav';
  nav.setAttribute('aria-label', 'Mobile navigation');
  const mobileLinks = [
    ['Home', 'home.html', '⌂'],
    ['Engine', 'search.html', '⌕'],
    ['Tools', 'tools.html', '⌘'],
    ['Projects', 'projects.html', '▦'],
    ['About', 'about.html', 'ⓘ']
  ];
  mobileLinks.forEach(([label, file, icon]) => {
    const link = document.createElement('a');
    link.href = page(file);
    link.dataset.page = file;
    if (currentFile === file) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
    const symbol = document.createElement('b');
    symbol.setAttribute('aria-hidden', 'true');
    symbol.textContent = icon;
    const text = document.createElement('span');
    text.textContent = label;
    link.append(symbol, text);
    nav.append(link);
  });
  document.body.append(nav);

  const desktopNav = document.querySelector('.main-nav ul');
  if (desktopNav) {
    const additions = [
      ['Engine', 'search.html'],
      ['Projects', 'projects.html'],
      ['Apps', 'projects.html#apps'],
      ['Downloads', 'downloads.html'],
      ['Gallery', 'gallery.html'],
      ['Documentation', 'documentation.html'],
      ['Dashboard', 'home.html'],
      ['About', 'about.html'],
      ['Tools', 'tools.html'],
      ['Settings', 'settings.html'],
      ['Status', 'status.html']
    ];
    additions.forEach(([label, file]) => {
      const exists = [...desktopNav.querySelectorAll('a')].some((item) =>
        item.textContent.trim().toLowerCase() === label.toLowerCase()
      );
      if (exists) return;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = page(file);
      link.textContent = label;
      if (currentFile === file) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
      item.append(link);
      desktopNav.append(item);
    });
  }

  const offline = document.createElement('div');
  offline.className = 'hcr-offline';
  offline.setAttribute('role', 'status');
  offline.setAttribute('aria-live', 'polite');
  offline.textContent = 'Offline — local interface available; network services may be unavailable.';
  document.body.append(offline);
  const updateOnline = () => offline.classList.toggle('show', !navigator.onLine);
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);
  updateOnline();

  const modal = document.createElement('div');
  modal.className = 'hcr-modal-backdrop';
  modal.hidden = true;
  modal.innerHTML = `
    <section class="hcr-modal" role="dialog" aria-modal="true" aria-labelledby="hcr-info-title">
      <div class="hcr-modal-head">
        <h2 id="hcr-info-title">DeveloperHCR™</h2>
        <button class="hcr-icon-button" type="button" aria-label="Close DeveloperHCR information">×</button>
      </div>
      <div class="hcr-modal-body">
        <p><strong>About the platform:</strong> DeveloperHCR brings software projects, practical tools, and documentation together.</p>
        <p><strong>Mission:</strong> build useful, accessible technology and encourage responsible development.</p>
        <div class="hcr-grid">
          <article class="hcr-card"><h3>Projects</h3><p>DevX OS, DevX Billing, and DeveloperHCR Engine.</p></article>
          <article class="hcr-card"><h3>Technology</h3><p>Responsive web, browser APIs, local-first preferences, and static hosting.</p></article>
          <article class="hcr-card"><h3>Version</h3><p>Platform 2026.12</p></article>
        </div>
        <p><strong>Developer:</strong> DeveloperHCR</p>
        <p><a href="https://github.com/DeveloperHCR/HCRAPP" target="_blank" rel="noopener noreferrer">GitHub source</a> ·
          <a href="${page('documentation.html')}">Documentation</a> ·
          <a href="${page('about.html')}">About and authorized administration</a> ·
          <a href="${page('privacy.html')}">Privacy, legal, and security</a> ·
          <a href="mailto:developerhcr@gmail.com">Contact</a></p>
      </div>
    </section>`;
  document.body.append(modal);
  const infoClose = modal.querySelector('button');
  let modalOpener = null;
  const closeModal = () => {
    modal.hidden = true;
    if (modalOpener instanceof HTMLElement) modalOpener.focus();
  };
  infoClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  document.querySelectorAll('.brand-logo a, [data-hcr-brand]').forEach((brand) => {
    brand.setAttribute('aria-haspopup', 'dialog');
    brand.addEventListener('click', (event) => {
      event.preventDefault();
      modalOpener = brand;
      modal.hidden = false;
      infoClose.focus();
    });
    brand.addEventListener('keydown', (event) => {
      if (event.key === ' ') {
        event.preventDefault();
        brand.click();
      }
    });
  });

  const themeKey = 'developerhcr-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
  const applyTheme = (theme) => {
    const resolved = theme === 'system' ? (systemTheme.matches ? 'light' : 'dark') : theme;
    document.body.classList.toggle('light-mode', resolved === 'light');
  };
  const savedTheme = storage.get(themeKey) || 'system';
  applyTheme(savedTheme);
  window.developerHCRSetTheme = (theme) => {
    const choice = ['light', 'dark', 'system'].includes(theme) ? theme : 'system';
    storage.set(themeKey, choice);
    applyTheme(choice);
  };
  systemTheme.addEventListener('change', () => {
    if ((storage.get(themeKey) || 'system') === 'system') applyTheme('system');
  });

  const guideKey = 'hcr-guide-completed';
  const guideSteps = [
    { selector: 'a[href$="search.html"]', text: 'This is DeveloperHCR Engine: search and navigate the platform.' },
    { selector: 'a[href$="projects.html"]', text: 'Explore projects and apps from the project catalog.' },
    { selector: 'a[href$="downloads.html"]', text: 'Open Downloads for releases and their published details.' },
    { selector: 'a[href$="tools.html"]', text: 'Use Tools for browser-local developer, creative, and defensive utilities.' },
    { selector: 'a[href$="about.html"]', text: 'About contains platform information and a link to the authenticated local admin service.' },
    { selector: '.brand-logo a, [data-hcr-brand]', text: 'Select the DeveloperHCR logo to open the platform information panel.' }
  ];
  let guide = null;
  let guideStep = 0;
  let previousGuideTarget = null;
  const clearGuideTarget = () => {
    previousGuideTarget?.classList.remove('hcr-guide-target');
    previousGuideTarget = null;
  };
  const renderGuideStep = () => {
    const step = guideSteps[guideStep];
    clearGuideTarget();
    const target = [...document.querySelectorAll(step.selector)].find((element) =>
      element instanceof HTMLElement &&
      element.getClientRects().length > 0 &&
      window.getComputedStyle(element).visibility !== 'hidden'
    );
    if (target instanceof HTMLElement) {
      target.classList.add('hcr-guide-target');
      previousGuideTarget = target;
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const targetRect = target.getBoundingClientRect();
      const panelRect = guide.getBoundingClientRect();
      const left = Math.max(12, Math.min(
        window.innerWidth - panelRect.width - 12,
        targetRect.left + targetRect.width / 2 - panelRect.width / 2
      ));
      const above = targetRect.top > window.innerHeight * 0.65;
      const preferredTop = above
        ? targetRect.top - panelRect.height - 14
        : targetRect.bottom + 14;
      const top = Math.max(12, Math.min(
        window.innerHeight - panelRect.height - 12,
        preferredTop
      ));
      const arrowLeft = Math.max(12, Math.min(
        panelRect.width - 32,
        targetRect.left + targetRect.width / 2 - left - 10
      ));
      guide.style.left = `${left}px`;
      guide.style.top = `${top}px`;
      guide.style.setProperty('--hcr-guide-arrow-left', `${arrowLeft}px`);
      guide.classList.toggle('hcr-guide-above', above);
    }
    guide.querySelector('[data-guide-text]').textContent = `${step.text} (${guideStep + 1} of ${guideSteps.length})`;
    guide.querySelector('[data-guide-back]').disabled = guideStep === 0;
    guide.querySelector('[data-guide-next]').textContent = guideStep === guideSteps.length - 1 ? 'Finish' : 'Next';
  };
  const closeGuide = (completed) => {
    clearGuideTarget();
    if (completed) storage.set(guideKey, 'true');
    guide?.remove();
    guide = null;
  };
  const startGuide = () => {
    if (guide) return;
    guide = document.createElement('aside');
    guide.className = 'hcr-guide';
    guide.setAttribute('role', 'dialog');
    guide.setAttribute('aria-modal', 'true');
    guide.setAttribute('aria-labelledby', 'hcr-guide-title');
    guide.innerHTML = `
      <strong id="hcr-guide-title">Welcome to DeveloperHCR™</strong>
      <p data-guide-text></p>
      <div class="hcr-guide-actions">
        <button type="button" data-guide-skip>Skip</button>
        <button type="button" data-guide-back>Back</button>
        <button type="button" class="hcr-primary" data-guide-next>Next</button>
      </div>`;
    document.body.append(guide);
    guideStep = 0;
    guide.querySelector('[data-guide-skip]').addEventListener('click', () => closeGuide(true));
    guide.querySelector('[data-guide-back]').addEventListener('click', () => {
      if (guideStep > 0) {
        guideStep -= 1;
        renderGuideStep();
      }
    });
    guide.querySelector('[data-guide-next]').addEventListener('click', () => {
      if (guideStep === guideSteps.length - 1) {
        closeGuide(true);
      } else {
        guideStep += 1;
        renderGuideStep();
      }
    });
    renderGuideStep();
    guide.querySelector('[data-guide-next]').focus();
  };
  if (!storage.get(guideKey) && currentFile !== 'index.html') startGuide();
  window.hcrRestartGuide = () => {
    storage.remove(guideKey);
    startGuide();
  };

  if (currentFile === 'home.html') {
    const panel = document.createElement('section');
    panel.className = 'hcr-card hcr-server-panel';
    panel.innerHTML = `
      <div class="hcr-server-heading">
        <div><strong>SERVER STATUS</strong><p id="hcr-server-state" role="status" aria-live="polite">Checking local service…</p></div>
        <button id="hcr-server-refresh" class="hcr-icon-button hcr-refresh-button" type="button">Refresh Status</button>
      </div>
      <p id="hcr-server-last-check" class="hcr-server-note">Last successful health check: Not checked this session.</p>
      <p class="hcr-server-note">The hosted website does not imply that a local service is running. “Running” appears only after a successful local health check.</p>`;
    document.querySelector('footer')?.before(panel);
    const state = panel.querySelector('#hcr-server-state');
    const lastCheck = panel.querySelector('#hcr-server-last-check');
    const refresh = panel.querySelector('#hcr-server-refresh');
    const lastSuccessfulCheck = (() => {
      try {
        return sessionStorage.getItem('hcr-local-service-last-success');
      } catch {
        return null;
      }
    })();
    if (lastSuccessfulCheck) {
      const date = new Date(lastSuccessfulCheck);
      if (!Number.isNaN(date.getTime())) {
        lastCheck.textContent = `Last successful health check: ${date.toLocaleString()}`;
      }
    }
    const check = async () => {
      refresh.disabled = true;
      state.textContent = 'Checking local service…';
      state.classList.remove('is-running');
      if (!navigator.onLine) {
        state.textContent = 'Offline — live service status is unavailable.';
        refresh.disabled = false;
        return;
      }
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 4000);
      try {
        const response = await fetch('http://127.0.0.1:3383/health', {
          cache: 'no-store',
          signal: controller.signal
        });
        const health = await response.json();
        if (!response.ok || health.ok !== true || health.running !== true) throw new Error('unavailable');
        state.textContent = '● SERVER IS STILL RUNNING.';
        state.classList.add('is-running');
        const checkedAt = new Date();
        lastCheck.textContent = `Last successful health check: ${checkedAt.toLocaleString()}`;
        try {
          sessionStorage.setItem('hcr-local-service-last-success', checkedAt.toISOString());
        } catch {
          lastCheck.textContent += ' (not saved for this session)';
        }
      } catch (error) {
        state.textContent = 'LOCAL DEVELOPERHCR SERVICE — NOT CONNECTED';
      } finally {
        window.clearTimeout(timeout);
        refresh.disabled = false;
      }
    };
    refresh.addEventListener('click', check);
    check();
  }

  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register(assetUrl('../sw.js').href).catch(() => {
      console.warn('Offline support could not be enabled for this session.');
    });
  }
})();
