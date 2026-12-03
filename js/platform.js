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
      ['Dashboard', 'dashboard.html'],
      ['Videos', 'videos.html'],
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

  const recentKey = 'hcr-recent-pages';
  const recentPages = new Set([
    'home.html', 'dashboard.html', 'search.html', 'projects.html', 'downloads.html',
    'gallery.html', 'documentation.html', 'tools.html', 'devx-billing.html', 'videos.html',
    'settings.html', 'status.html', 'about.html', 'api.html'
  ]);
  if (recentPages.has(currentFile)) {
    try {
      const previous = JSON.parse(sessionStorage.getItem(recentKey) || '[]');
      const valid = Array.isArray(previous) ? previous.filter((file) => recentPages.has(file)) : [];
      sessionStorage.setItem(recentKey, JSON.stringify([currentFile, ...valid.filter((file) => file !== currentFile)].slice(0, 8)));
    } catch {
      // Recent pages are optional and remain limited to the current tab.
    }
  }

  const commandActions = [
    { label: 'Home', file: 'home.html', aliases: ['home', 'start', 'main page', 'home kholo'] },
    { label: 'DeveloperHCR Engine', file: 'search.html', aliases: ['engine', 'search', 'engine kholo'] },
    { label: 'Projects', file: 'projects.html', aliases: ['projects', 'apps', 'project kholo'] },
    { label: 'Downloads', file: 'downloads.html', aliases: ['downloads', 'download'] },
    { label: 'Security Lab and System Tools', file: 'tools.html', aliases: ['tools', 'security lab', 'system tools', 'creative lab'] },
    { label: 'DevX Billing', file: 'devx-billing.html', aliases: ['billing', 'devx billing', 'invoice'] },
    { label: 'Documentation', file: 'documentation.html', aliases: ['documentation', 'docs', 'help', 'guide'] },
    { label: 'Videos', file: 'videos.html', aliases: ['videos', 'youtube', 'video hub'] },
    { label: 'Dashboard', file: 'dashboard.html', aliases: ['dashboard', 'workspace'] },
    { label: 'Settings', file: 'settings.html', aliases: ['settings', 'preferences'] },
    { label: 'About and Admin information', file: 'about.html', aliases: ['about', 'admin'] },
    { label: 'Service Status', file: 'status.html', aliases: ['status', 'server status'] },
    { label: 'AI availability', file: 'api.html', aliases: ['ai', 'ai settings', 'api'] },
    { label: 'Use system theme', theme: 'system', aliases: ['system theme', 'system mode'] },
    { label: 'Use dark theme', theme: 'dark', aliases: ['dark theme', 'dark mode'] },
    { label: 'Use light theme', theme: 'light', aliases: ['light theme', 'light mode'] }
  ];
  const palette = document.createElement('dialog');
  palette.className = 'hcr-command-palette';
  palette.setAttribute('aria-labelledby', 'hcr-command-title');
  palette.innerHTML = `
    <form method="dialog" class="hcr-command-head">
      <label id="hcr-command-title" for="hcr-command-query">Search pages and actions</label>
      <button type="submit" class="hcr-icon-button" aria-label="Close command palette">×</button>
    </form>
    <input id="hcr-command-query" type="search" autocomplete="off" placeholder="Type a page or action…">
    <ul class="hcr-command-results" id="hcr-command-results" aria-label="Available pages and actions"></ul>
    <p class="hcr-command-hint">Ctrl+K / ⌘K to open · Escape to close</p>`;
  document.body.append(palette);
  const paletteInput = palette.querySelector('#hcr-command-query');
  const paletteResults = palette.querySelector('#hcr-command-results');
  let paletteOpener = null;
  const normalizeCommand = (value) => value.toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(open|go to|show|launch)\s+/u, '')
    .replace(/\s+(kholo|khol do)$/u, '');
  const renderCommandResults = () => {
    const query = normalizeCommand(paletteInput.value);
    const matches = commandActions.filter((action) => {
      if (!query) return true;
      return normalizeCommand(action.label).includes(query) ||
        action.aliases.some((alias) => normalizeCommand(alias).includes(query) || query.includes(normalizeCommand(alias)));
    });
    paletteResults.replaceChildren();
    matches.forEach((action, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = action.label;
      button.addEventListener('click', () => {
        palette.close();
        if (action.file) window.location.href = page(action.file);
        else if (typeof window.developerHCRSetTheme === 'function') window.developerHCRSetTheme(action.theme);
      });
      if (index === 0) button.dataset.firstResult = 'true';
      item.append(button);
      paletteResults.append(item);
    });
    if (!matches.length) {
      const empty = document.createElement('li');
      empty.className = 'hcr-command-empty';
      empty.textContent = 'No matching pages or allowlisted actions.';
      paletteResults.append(empty);
    }
  };
  palette.addEventListener('close', () => {
    if (paletteOpener instanceof HTMLElement) paletteOpener.focus();
  });
  palette.addEventListener('click', (event) => {
    if (event.target === palette) palette.close();
  });
  paletteInput.addEventListener('input', renderCommandResults);
  paletteInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      paletteResults.querySelector('button')?.click();
    }
  });
  const openPalette = (opener) => {
    if (palette.open) return;
    paletteOpener = opener instanceof HTMLElement ? opener : document.activeElement;
    renderCommandResults();
    palette.showModal();
    paletteInput.value = '';
    renderCommandResults();
    paletteInput.focus();
  };
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openPalette(document.activeElement);
    }
  });
  const paletteTrigger = document.createElement('button');
  paletteTrigger.type = 'button';
  paletteTrigger.className = 'hcr-palette-trigger';
  paletteTrigger.textContent = '⌕ Search · Ctrl K';
  paletteTrigger.setAttribute('aria-label', 'Open page and action search');
  paletteTrigger.addEventListener('click', () => openPalette(paletteTrigger));
  document.body.append(paletteTrigger);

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
    if (typeof window.developerHCRApplySiteTheme === 'function') {
      window.developerHCRApplySiteTheme(choice);
    }
  };
  const updateSystemTheme = () => {
    if ((storage.get(themeKey) || 'system') === 'system') applyTheme('system');
  };
  if (typeof systemTheme.addEventListener === 'function') {
    systemTheme.addEventListener('change', updateSystemTheme);
  } else {
    systemTheme.addListener(updateSystemTheme);
  }

  const guideKey = 'hcr-guide-completed';
  const guideSteps = [
    { selector: '.brand-logo a, [data-hcr-brand]', text: 'DeveloperHCR™ is the platform brand. Select its logo to open platform information.' },
    { selector: '.main-nav a[href$="home.html"], .hcr-mobile-nav a[href$="home.html"]', text: 'Home introduces the platform and featured projects.' },
    { selector: '.main-nav a[href$="search.html"], .hcr-mobile-nav a[href$="search.html"]', text: 'Engine provides web search and internal navigation. External providers may receive submitted searches.' },
    { selector: '.main-nav a[href$="api.html"], a[href$="api.html"]', text: 'AI information explains current availability. No secure AI backend is configured on this static site.' },
    { selector: '.main-nav a[href$="projects.html"], .hcr-mobile-nav a[href$="projects.html"]', text: 'Projects lists verified DeveloperHCR work and published source links.' },
    { selector: '.main-nav a[href$="downloads.html"], a[href$="downloads.html"]', text: 'Downloads links to releases that actually exist; unavailable files are not advertised.' },
    { selector: '.main-nav a[href$="tools.html"], .hcr-mobile-nav a[href$="tools.html"]', text: 'Tools contains browser-local creative, system, and defensive utilities.' },
    { selector: 'a[href$="devx-billing.html"], a[href*="DevX_Billing"]', text: 'DevX Billing opens the available billing app. Browser-local invoice data is not cloud-synced.' },
    { selector: '.main-nav a[href$="dashboard.html"], a[href$="dashboard.html"]', text: 'Dashboard provides a local guest workspace, favorites, and this-tab recent pages.' },
    { selector: '.main-nav a[href$="settings.html"], a[href$="settings.html"]', text: 'Settings manages local preferences, privacy controls, and the guide restart.' }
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
  if (!storage.get(guideKey) && currentFile === 'home.html') startGuide();
  window.hcrRestartGuide = () => {
    storage.remove(guideKey);
    startGuide();
  };

  if (currentFile === 'home.html' || currentFile === 'dashboard.html') {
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
    let updateNotice = null;
    const showUpdateNotice = (registration) => {
      if (!registration.waiting || !navigator.serviceWorker.controller || updateNotice) return;
      updateNotice = document.createElement('aside');
      updateNotice.className = 'hcr-update-notice';
      updateNotice.setAttribute('role', 'status');
      const message = document.createElement('span');
      message.textContent = 'A HCRAPP update is ready.';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Reload to update';
      button.addEventListener('click', () => registration.waiting.postMessage({ type: 'SKIP_WAITING' }));
      updateNotice.append(message, button);
      document.body.append(updateNotice);
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      window.hcrInstallPrompt = event;
      const installStatus = document.getElementById('install-status');
      const installButton = document.getElementById('install-app');
      if (installStatus) installStatus.textContent = 'This browser can install the HCRAPP web app.';
      if (installButton) installButton.hidden = false;
    });
    navigator.serviceWorker.register(assetUrl('../sw.js').href)
      .then((registration) => {
        showUpdateNotice(registration);
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed') showUpdateNotice(registration);
          });
        });
      })
      .catch(() => {
        const installStatus = document.getElementById('install-status');
        if (installStatus) installStatus.textContent = 'Offline support could not be enabled in this session.';
      });
    window.hcrInstallPwa = async () => {
      const promptEvent = window.hcrInstallPrompt;
      if (!promptEvent) return 'Install prompt unavailable. Use the browser menu to install when supported.';
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.hcrInstallPrompt = null;
      return choice.outcome === 'accepted' ? 'HCRAPP installation accepted.' : 'Installation dismissed.';
    };
  }
})();
