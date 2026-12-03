(function () {
  const config = window.DEVELOPERHCR_CONFIG || {};
  const serviceName = typeof config.serviceName === 'string' && config.serviceName.trim()
    ? config.serviceName.trim()
    : 'HCRAPP Web';
  const endpoint = typeof config.serviceHealthEndpoint === 'string'
    ? config.serviceHealthEndpoint.trim()
    : '';

  document.querySelectorAll('[data-server-status]').forEach((panel) => {
    const name = panel.querySelector('[data-service-name]');
    const state = panel.querySelector('[data-service-state]');
    const response = panel.querySelector('[data-service-response]');
    const lastChecked = panel.querySelector('[data-service-checked]');
    const error = panel.querySelector('[data-service-error]');
    const refresh = panel.querySelector('[data-service-refresh]');
    if (!name || !state || !response || !lastChecked || !error || !refresh) return;

    name.textContent = serviceName;
    let checkInProgress = false;

    const setState = (label, className) => {
      state.textContent = label;
      state.classList.remove('is-online', 'is-offline', 'is-unconfigured');
      if (className) state.classList.add(className);
    };

    const check = async () => {
      if (!endpoint) {
        setState('SERVER STATUS — NOT CONFIGURED', 'is-unconfigured');
        response.textContent = 'No health endpoint is configured.';
        lastChecked.textContent = 'Never';
        error.textContent = '';
        refresh.disabled = false;
        return;
      }

      let healthUrl;
      try {
        healthUrl = new URL(endpoint);
        if (healthUrl.protocol !== 'https:' || healthUrl.username || healthUrl.password) {
          throw new Error('Configure a public HTTPS health endpoint without embedded credentials.');
        }
      } catch (reason) {
        setState('Unavailable', 'is-offline');
        response.textContent = 'Health check not sent.';
        lastChecked.textContent = 'Not checked';
        error.textContent = reason instanceof Error ? reason.message : 'The configured health endpoint is invalid.';
        return;
      }

      if (checkInProgress) return;
      checkInProgress = true;
      refresh.disabled = true;
      error.textContent = '';
      setState('Checking…', '');
      response.textContent = 'Waiting for the configured service.';

      try {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 8000);
        let result;
        try {
          result = await fetch(healthUrl.href, {
            method: 'GET',
            cache: 'no-store',
            credentials: 'omit',
            signal: controller.signal,
            headers: { Accept: 'application/json, text/plain;q=0.9' }
          });
        } finally {
          window.clearTimeout(timeout);
        }

        response.textContent = `HTTP ${result.status}${result.statusText ? ` ${result.statusText}` : ''}`;
        if (!result.ok) {
          throw new Error(`The health endpoint returned HTTP ${result.status}.`);
        }

        const contentType = result.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const health = await result.json();
          const unhealthy = health && (
            health.ok === false ||
            health.healthy === false ||
            ['error', 'failed', 'offline', 'unhealthy'].includes(String(health.status || '').toLowerCase())
          );
          if (unhealthy) throw new Error('The service health response reports an unhealthy state.');
        }

        setState('Online', 'is-online');
      } catch (reason) {
        setState('Offline / Unavailable', 'is-offline');
        error.textContent = reason instanceof DOMException && reason.name === 'AbortError'
          ? 'The health check timed out.'
          : reason instanceof Error
            ? reason.message
            : 'The health check failed.';
      } finally {
        lastChecked.textContent = new Date().toLocaleString();
        refresh.disabled = false;
        checkInProgress = false;
      }
    };

    refresh.addEventListener('click', check);
    check();
  });
})();
