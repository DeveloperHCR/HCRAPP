(() => {
  const theme = document.getElementById("theme");
  const compact = document.getElementById("compact");
  const animations = document.getElementById("animations");
  const privateToggle = document.getElementById("private");
  const privacyStatus = document.getElementById("privacy-status");
  const aiStatus = document.getElementById("ai-status");
  const apiKey = document.getElementById("api-key");

  const readPreference = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };

  const writePreference = (key, value, status) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      status.textContent = "Could not save this preference in this browser.";
      return false;
    }
  };
  const readPrivateSession = () => {
    try {
      const value = localStorage.getItem("hcr-private-session");
      if (value !== null) return value === "true";
    } catch {
      // Fall through to the same-origin cookie fallback used by the Engine.
    }
    const cookie = document.cookie.split("; ").find((item) => item.startsWith("hcr-private-session="));
    return cookie ? cookie.slice("hcr-private-session=".length) === "true" : true;
  };
  const savePrivateSession = (enabled) => {
    let saved = false;
    try {
      localStorage.setItem("hcr-private-session", String(enabled));
      saved = true;
    } catch {
      // The Engine can still use the same-origin cookie fallback.
    }
    try {
      document.cookie = `hcr-private-session=${enabled};path=/;SameSite=Lax`;
      saved = saved || document.cookie.split("; ").some((item) => item === `hcr-private-session=${enabled}`);
    } catch {
      // Report failure to the settings page below.
    }
    return saved;
  };
  const preferenceKeys = new Set([
    "hcr-private-session", "hcr-compact", "hcr-animations", "hcr-guide-completed",
    "developerhcr-theme", "developerhcr-style", "developerhcr-language", "developerhcr-last-search",
    "developerhcr-recent-searches", "developerhcr-extensions", "hcr-favorite-projects",
  ]);
  const isPreferenceKey = (key) => key.startsWith("developerhcr-engine-") || preferenceKeys.has(key);

  const setTheme = (value) => {
    if (typeof window.developerHCRSetTheme === "function") {
      window.developerHCRSetTheme(value);
    } else {
      document.documentElement.dataset.theme = value;
    }
  };

  theme.value = readPreference("developerhcr-theme", "system");
  theme.addEventListener("change", () => {
    setTheme(theme.value);
    writePreference("developerhcr-theme", theme.value, privacyStatus);
  });

  compact.checked = readPreference("hcr-compact", "false") === "true";
  document.body.classList.toggle("compact-mode", compact.checked);
  compact.addEventListener("change", () => {
    document.body.classList.toggle("compact-mode", compact.checked);
    writePreference("hcr-compact", String(compact.checked), privacyStatus);
  });

  animations.checked = readPreference("hcr-animations", "true") === "true";
  const animationStyle = document.createElement("style");
  animationStyle.textContent = "*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}";
  animationStyle.id = "hcr-disable-animations";
  const updateAnimations = () => {
    if (!animations.checked && !animationStyle.isConnected) document.head.append(animationStyle);
    if (animations.checked) animationStyle.remove();
  };
  updateAnimations();
  animations.addEventListener("change", () => {
    updateAnimations();
    writePreference("hcr-animations", String(animations.checked), privacyStatus);
  });

  privateToggle.checked = readPrivateSession();
  const clearSearchHistory = () => {
    let cleared = true;
    const historyKeys = ["developerhcr-last-search", "developerhcr-recent-searches", "hcr-search-history"];
    try {
      historyKeys.forEach((key) => localStorage.removeItem(key));
    } catch {
      cleared = false;
    }
    try {
      historyKeys.forEach((key) => {
        document.cookie = `${key}=;max-age=0;path=/;SameSite=Lax`;
      });
      if (document.cookie.split("; ").some((cookie) =>
        historyKeys.some((key) => cookie.startsWith(`${key}=`))
      )) cleared = false;
    } catch {
      cleared = false;
    }
    return cleared;
  };

  privateToggle.addEventListener("change", () => {
    const saved = savePrivateSession(privateToggle.checked);
    if (privateToggle.checked) {
      const cleared = clearSearchHistory();
      privacyStatus.textContent = !cleared
        ? "Private Session is on, but some stored history could not be cleared."
        : saved
          ? "Private Session is on. Local Engine search history was cleared."
          : "Private Session is on for now, but this preference could not be saved.";
    } else if (saved) {
      privacyStatus.textContent = "Private Session is off. The Engine may save recent searches locally until you turn it back on or clear history.";
    } else {
      privateToggle.checked = true;
      privacyStatus.textContent = "Could not save this privacy setting. The Engine will default to Private Session on.";
    }
  });

  document.getElementById("clearhistory").addEventListener("click", () => {
    privacyStatus.textContent = clearSearchHistory()
      ? "DeveloperHCR search history was cleared from this browser."
      : "Some search history could not be cleared from browser storage.";
  });

  document.getElementById("clearcache").addEventListener("click", async () => {
    if (!("caches" in window)) {
      privacyStatus.textContent = "This browser does not support clearing the application cache.";
      return;
    }
    try {
      const keys = await caches.keys();
      const appCaches = keys.filter((key) => key.startsWith("hcrapp-"));
      await Promise.all(appCaches.map((key) => caches.delete(key)));
      privacyStatus.textContent = appCaches.length
        ? "DeveloperHCR cached app files were cleared. They will be downloaded again when online."
        : "No DeveloperHCR app cache was found.";
    } catch {
      privacyStatus.textContent = "Could not clear the DeveloperHCR app cache in this browser.";
    }
  });

  document.getElementById("cleardata").addEventListener("click", () => {
    if (!window.confirm("Reset DeveloperHCR preferences, favorites, and temporary session history on this device? Billing invoices are kept. This cannot be undone.")) return;
    let cleared = true;
    try {
      for (const key of Object.keys(localStorage)) {
        if (isPreferenceKey(key)) {
          localStorage.removeItem(key);
        }
      }
      document.cookie.split(";").forEach((cookie) => {
        const name = cookie.split("=")[0].trim();
        if (isPreferenceKey(name)) {
          document.cookie = `${name}=;max-age=0;path=/;SameSite=Lax`;
        }
      });
      sessionStorage.removeItem("hcr-recent-pages");
      sessionStorage.removeItem("hcr-local-service-last-success");
      if (document.cookie.split("; ").some((cookie) => isPreferenceKey(cookie.split("=")[0]))) {
        cleared = false;
      }
    } catch {
      cleared = false;
    }
    const privateSaved = savePrivateSession(true);
    theme.value = "system";
    compact.checked = false;
    animations.checked = true;
    privateToggle.checked = true;
    document.body.classList.remove("compact-mode");
    animationStyle.remove();
    setTheme("system");
    privacyStatus.textContent = cleared && privateSaved
      ? "DeveloperHCR preferences, favorites, and temporary history were cleared. Billing records were kept; Private Session remains on."
      : "Some browser data could not be cleared or the Private Session preference could not be saved.";
  });

  document.getElementById("delete-api-key").addEventListener("click", () => {
    apiKey.value = "";
    aiStatus.textContent = "The key field was cleared. API keys are not stored or transmitted by this page.";
  });

  document.getElementById("guide").addEventListener("click", () => {
    if (typeof window.hcrRestartGuide === "function") {
      window.hcrRestartGuide();
    } else {
      privacyStatus.textContent = "The platform guide is unavailable on this page.";
    }
  });

  const storageStatus = document.getElementById("storage-status");
  if (navigator.storage?.estimate) {
    navigator.storage.estimate().then((estimate) => {
      const usage = Number.isFinite(estimate.usage) ? `${(estimate.usage / 1024 / 1024).toFixed(1)} MB used` : "usage unavailable";
      const quota = Number.isFinite(estimate.quota) ? `${(estimate.quota / 1024 / 1024).toFixed(0)} MB estimated quota` : "quota unavailable";
      storageStatus.textContent = `Browser storage estimate: ${usage} · ${quota}. Estimate covers this origin, not only DeveloperHCR.`;
    }).catch(() => {
      storageStatus.textContent = "Browser storage estimate is unavailable.";
    });
  } else {
    storageStatus.textContent = "This browser does not report a storage estimate.";
  }
  document.getElementById("run-diagnostics").addEventListener("click", () => {
    const serviceWorker = "serviceWorker" in navigator ? "supported" : "not supported";
    const secureContext = window.isSecureContext ? "secure context" : "not a secure context";
    const result = `Network: ${navigator.onLine ? "online" : "offline"} · Service worker: ${serviceWorker} · Web Crypto: ${window.crypto?.subtle ? "available" : "unavailable"} · Context: ${secureContext}`;
    document.getElementById("diagnostics-status").textContent = result;
  });
})();
