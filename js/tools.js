(() => {
  const byId = (id) => document.getElementById(id);
  const text = (id, value) => {
    const node = byId(id);
    if (node) node.textContent = value;
  };
  const on = (id, event, handler) => {
    const node = byId(id);
    if (node) node.addEventListener(event, handler);
  };
  const encodeBase64 = (value) => {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  };
  const decodeBase64 = (value) => {
    const binary = atob(value.trim());
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  };

  document.querySelectorAll("[data-lab]").forEach((button) => {
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(button.classList.contains("active")));
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-lab]").forEach((tab) => {
        const selected = tab === button;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
      });
      document.querySelectorAll(".lab").forEach((panel) => {
        const selected = panel.id === button.dataset.lab;
        panel.classList.toggle("active", selected);
        panel.hidden = !selected;
      });
    });
  });
  document.querySelectorAll(".lab").forEach((panel) => {
    panel.setAttribute("role", "tabpanel");
    panel.hidden = !panel.classList.contains("active");
  });

  on("pw", "input", () => {
    const value = byId("pw").value;
    const score = [
      value.length >= 12,
      /[A-Z]/.test(value) && /[a-z]/.test(value),
      /\d/.test(value),
      /[^A-Za-z0-9]/.test(value),
    ].filter(Boolean).length;
    text("pwout", value
      ? `Basic heuristic: ${score}/4. Prefer a long, unique passphrase and a password manager; this is not a security guarantee.`
      : "Enter text locally. The sample is not stored.");
  });

  on("b64enc", "click", () => {
    try {
      text("b64out", encodeBase64(byId("b64in").value));
    } catch {
      text("b64out", "Unable to encode this text in the current browser.");
    }
  });
  on("b64dec", "click", () => {
    try {
      text("b64out", decodeBase64(byId("b64in").value));
    } catch {
      text("b64out", "Invalid Base64 data or invalid UTF-8 text.");
    }
  });

  on("randomize", "click", () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    const length = Math.max(8, Math.min(128, Number.parseInt(byId("randlen").value, 10) || 32));
    if (!window.crypto?.getRandomValues) {
      text("randout", "A cryptographically secure random generator is unavailable in this browser.");
      return;
    }
    const limit = Math.floor(0x100000000 / chars.length) * chars.length;
    let result = "";
    while (result.length < length) {
      const values = new Uint32Array(Math.max(length - result.length, 16));
      window.crypto.getRandomValues(values);
      for (const value of values) {
        if (value < limit) result += chars[value % chars.length];
        if (result.length === length) break;
      }
    }
    text("randout", result);
  });

  on("inspect", "click", () => {
    const value = byId("inspectin").value.trim();
    const parts = value.split(".");
    if (parts.length === 3) {
      try {
        const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = payload.padEnd(Math.ceil(payload.length / 4) * 4, "=");
        const binary = atob(padded);
        const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
        text("inspectout", JSON.stringify(JSON.parse(new TextDecoder().decode(bytes)), null, 2));
      } catch {
        text("inspectout", "JWT-like value detected, but its payload is not valid readable JSON. Decoding does not verify its signature.");
      }
      return;
    }
    try {
      const url = new URL(value);
      text("inspectout", `Protocol: ${url.protocol}\nHost: ${url.host}\nPath: ${url.pathname}\nQuery keys: ${Array.from(url.searchParams.keys()).join(", ") || "(none)"}`);
    } catch {
      text("inspectout", "Enter an absolute URL or a three-part JWT-like value.");
    }
  });

  on("hashbtn", "click", async () => {
    if (!window.crypto?.subtle) {
      text("hashout", "Web Crypto is unavailable. Use a secure browser context (HTTPS or localhost).");
      return;
    }
    try {
      const algorithm = byId("hash-algorithm").value;
      const digest = await window.crypto.subtle.digest(algorithm, new TextEncoder().encode(byId("hashin").value));
      text("hashout", Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(""));
    } catch {
      text("hashout", "Could not calculate this digest in the current browser.");
    }
  });

  on("regexbtn", "click", () => {
    const pattern = byId("regex-pattern").value;
    const sample = byId("regex-sample").value;
    if (pattern.length > 500 || sample.length > 100000) {
      text("regexout", "Pattern limit: 500 characters. Sample limit: 100,000 characters.");
      return;
    }
    if (typeof Worker === "undefined") {
      text("regexout", "This browser does not support a safely time-limited local regex test.");
      return;
    }
    const worker = new Worker("../js/regex-worker.js");
    const timeout = window.setTimeout(() => {
      worker.terminate();
      text("regexout", "Test stopped after 300 ms. The pattern may be too costly to evaluate.");
    }, 300);
    worker.addEventListener("message", (event) => {
      window.clearTimeout(timeout);
      worker.terminate();
      text("regexout", event.data.error || (event.data.matches.length
        ? `Matches at character positions: ${event.data.matches.join(", ")}${event.data.truncated ? "\n(Showing first 50 matches.)" : ""}`
        : "No match."));
    });
    worker.addEventListener("error", () => {
      window.clearTimeout(timeout);
      worker.terminate();
      text("regexout", "Could not run this expression.");
    });
    worker.postMessage({ pattern, sample });
  });

  on("headercheck", "click", async () => {
    let url;
    try {
      url = new URL(byId("headerurl").value);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Unsupported protocol");
    } catch {
      text("headerout", "Enter a valid HTTP or HTTPS URL.");
      return;
    }
    text("headerout", `Checking ${url.origin}. The browser may block this request by CORS or mixed-content policy. No restrictions are bypassed.`);
    try {
      const response = await fetch(url.href, { method: "HEAD", mode: "cors", credentials: "omit", cache: "no-store" });
      const names = [
        "content-security-policy",
        "strict-transport-security",
        "x-content-type-options",
        "referrer-policy",
        "permissions-policy",
      ];
      const visible = names.map((name) => `${name}: ${response.headers.get(name) || "not visible / not present"}`);
      text("headerout", `HTTP ${response.status}\n${visible.join("\n")}\nOnly browser-exposed response headers are shown; this is not a full security audit.`);
    } catch {
      text("headerout", "Connection unavailable or blocked by browser policy. The browser does not expose a server-side result.");
    }
  });

  on("loganalyze", "click", () => {
    const value = byId("login").value.toLowerCase();
    const indicators = ["failed login", "401", "403", "permission denied", "suspicious", "admin"]
      .filter((indicator) => value.includes(indicator));
    text("logout", indicators.length
      ? `Local keyword indicators: ${indicators.join(", ")}\nNo log data was sent or stored.`
      : "No configured keywords found. This basic local check does not establish that logs are safe.");
  });

  on("palette", "click", () => {
    const color = byId("color").value;
    const channels = [1, 3, 5].map((index) => Number.parseInt(color.slice(index, index + 2), 16));
    const shades = [0.25, 0.5, 0.75, 1].map((factor) => `#${channels
      .map((channel) => Math.round(channel * factor).toString(16).padStart(2, "0")).join("")}`);
    text("paletteout", shades.join("  "));
  });
  on("gradient", "click", () => text("gradientout", `linear-gradient(135deg, ${byId("grad1").value}, ${byId("grad2").value})`));

  on("qrb", "click", () => {
    const output = byId("qrout");
    output.replaceChildren();
    if (!byId("qr-consent").checked) {
      output.textContent = "Opt in above before sending this content to the external QR service.";
      return;
    }
    const imageUrl = new URL("https://api.qrserver.com/v1/create-qr-code/");
    imageUrl.searchParams.set("size", "220x220");
    imageUrl.searchParams.set("data", byId("qrtext").value);
    const image = document.createElement("img");
    image.alt = "QR code generated by api.qrserver.com";
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
    image.style.maxWidth = "220px";
    image.src = imageUrl.href;
    image.addEventListener("error", () => {
      output.textContent = "The external QR service could not be reached.";
    }, { once: true });
    output.append(image);
    const disclosure = document.createElement("p");
    disclosure.textContent = "The text was sent to api.qrserver.com to generate this image.";
    output.append(disclosure);
  });

  const appendInlineMarkdown = (parent, line) => {
    const pieces = line.split(/(\*\*[^*]+\*\*)/g);
    pieces.forEach((piece) => {
      if (piece.startsWith("**") && piece.endsWith("**")) {
        const strong = document.createElement("strong");
        strong.textContent = piece.slice(2, -2);
        parent.append(strong);
      } else {
        parent.append(document.createTextNode(piece));
      }
    });
  };
  on("mdin", "input", () => {
    const preview = byId("mdout");
    const fragment = document.createDocumentFragment();
    byId("mdin").value.split("\n").forEach((line) => {
      const heading = /^(#{1,3})\s+(.+)$/.exec(line);
      const element = heading
        ? document.createElement(`h${heading[1].length}`)
        : document.createElement("p");
      appendInlineMarkdown(element, heading ? heading[2] : line || "\u00a0");
      fragment.append(element);
    });
    preview.replaceChildren(fragment);
  });

  on("jsonbtn", "click", () => {
    try {
      text("jsonout", JSON.stringify(JSON.parse(byId("jsonin").value), null, 2));
    } catch {
      text("jsonout", "Invalid JSON. Check the input and try again.");
    }
  });
  on("urlencode", "click", () => text("urlout", encodeURIComponent(byId("urlin").value)));
  on("urldecode", "click", () => {
    try {
      text("urlout", decodeURIComponent(byId("urlin").value));
    } catch {
      text("urlout", "Invalid percent-encoded text.");
    }
  });
  on("timestampbtn", "click", () => {
    const value = Number(byId("timestamp").value.trim());
    if (!Number.isFinite(value)) {
      text("timestampout", "Enter a Unix timestamp in seconds or milliseconds.");
      return;
    }
    const milliseconds = Math.abs(value) < 1e11 ? value * 1000 : value;
    const date = new Date(milliseconds);
    text("timestampout", Number.isNaN(date.getTime()) ? "Timestamp is outside the supported date range." : date.toISOString());
  });
  on("uuidbtn", "click", () => {
    if (window.crypto?.randomUUID) {
      text("uuidout", window.crypto.randomUUID());
      return;
    }
    if (!window.crypto?.getRandomValues) {
      text("uuidout", "A secure random generator is unavailable.");
      return;
    }
    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    text("uuidout", `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`);
  });

  const systemCards = [
    ["Browser", navigator.userAgent],
    ["Platform", navigator.platform || "Unavailable"],
    ["Language", navigator.language || "Unavailable"],
    ["Network status", navigator.onLine ? "Online" : "Offline"],
    ["Screen", `${screen.width} × ${screen.height}`],
    ["Viewport", `${window.innerWidth} × ${window.innerHeight}`],
    ["Timezone", Intl.DateTimeFormat().resolvedOptions().timeZone || "Unavailable"],
    ["Hardware threads", navigator.hardwareConcurrency || "Unavailable"],
    ["Device memory", navigator.deviceMemory ? `${navigator.deviceMemory} GB` : "Unavailable"],
    ["Touch input", navigator.maxTouchPoints ? "Available" : "Not reported"],
    ["Connection type", navigator.connection?.effectiveType || "Not reported by browser"],
  ];
  systemCards.forEach(([label, value]) => {
    const card = document.createElement("article");
    card.className = "card";
    const heading = document.createElement("h3");
    heading.textContent = label;
    const detail = document.createElement("p");
    detail.textContent = String(value);
    card.append(heading, detail);
    byId("sysgrid").append(card);
  });
  window.addEventListener("online", () => {
    const card = Array.from(byId("sysgrid").children).find((item) => item.querySelector("h3")?.textContent === "Network status");
    if (card) card.querySelector("p").textContent = "Online";
  });
  window.addEventListener("offline", () => {
    const card = Array.from(byId("sysgrid").children).find((item) => item.querySelector("h3")?.textContent === "Network status");
    if (card) card.querySelector("p").textContent = "Offline";
  });
  if (navigator.getBattery) {
    const card = document.createElement("article");
    card.className = "card";
    const heading = document.createElement("h3");
    heading.textContent = "Battery";
    const detail = document.createElement("p");
    detail.textContent = "Checking browser-reported battery status…";
    card.append(heading, detail);
    byId("sysgrid").append(card);
    navigator.getBattery().then((battery) => {
      const update = () => {
        detail.textContent = `${Math.round(battery.level * 100)}%${battery.charging ? " · charging" : ""}`;
      };
      update();
      battery.addEventListener("levelchange", update);
      battery.addEventListener("chargingchange", update);
    }).catch(() => {
      detail.textContent = "Battery status unavailable.";
    });
  }

  on("encodedbtn", "click", () => {
    const value = byId("encoded").value.trim();
    let result = "Not valid Base64 text";
    try {
      const decoded = atob(value);
      result = `${decoded.length ? `Decodes to ${decoded.length} bytes` : "Empty Base64 value"}`;
    } catch {
      // The input is not Base64; the remaining local indicators are still useful.
    }
    text("encodedout", `Length: ${value.length}\n${result}\nURL-like: ${/https?:\/\//i.test(value) ? "yes" : "no"}`);
  });
})();
