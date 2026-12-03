(() => {
  const $ = (id) => document.getElementById(id);
  const rows = $("rows");
  const status = $("message");
  const STORAGE_KEYS = {
    nextInvoice: "devxbilling:next-invoice",
    invoices: "devxbilling:invoices",
    lastInvoice: "devxbilling:last",
  };
  const LEGACY_STORAGE_KEYS = {
    nextInvoice: "hcr-billing-next-invoice",
    invoices: "hcr-billing-invoices",
    lastInvoice: "hcr-billing-last",
  };
  let saved = false;
  let fallbackFullscreen = false;

  const today = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const newInvoiceNumber = () => {
    const day = today().replace(/-/g, "");
    try {
      const previous = Number.parseInt(localStorage.getItem(STORAGE_KEYS.nextInvoice), 10);
      let sequence = Number.isSafeInteger(previous) && previous > 0 ? previous : 1;
      const savedInvoices = JSON.parse(localStorage.getItem(STORAGE_KEYS.invoices) || "[]");
      if (!Array.isArray(savedInvoices)) throw new Error("invalid invoice list");
      const used = new Set(savedInvoices.map((invoice) => invoice?.invoice).filter((value) => typeof value === "string"));
      while (used.has(`INV-${day}-${String(sequence).padStart(4, "0")}`)) sequence += 1;
      localStorage.setItem(STORAGE_KEYS.nextInvoice, String(sequence + 1));
      return `INV-${day}-${String(sequence).padStart(4, "0")}`;
    } catch {
      status.textContent = "Browser storage is unavailable; this invoice number is temporary and invoices cannot be saved here.";
      return `INV-${day}-${Date.now().toString().slice(-6)}`;
    }
  };
  const amount = (input) => {
    const parsed = Number(input.value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  };
  const money = (value) => value.toFixed(2);
  const setText = (id, value) => { $(id).textContent = value; };
  const markChanged = () => {
    saved = false;
    status.textContent = "Unsaved changes. Invoice data remains in this browser only.";
    calculate();
  };

  const addProduct = (item = {}) => {
    if (rows.querySelectorAll("tr").length >= 100) {
      status.textContent = "An invoice can contain at most 100 product rows.";
      return null;
    }
    const row = document.createElement("tr");
    const fields = [
      { key: "name", label: "Product name", value: item.name ?? "", type: "text", maxLength: 120, className: "name" },
      { key: "quantity", label: "Quantity", value: item.quantity ?? 1, type: "number", min: 0, step: "any" },
      { key: "price", label: "Price", value: item.price ?? 0, type: "number", min: 0, step: "0.01" },
      { key: "discount", label: "Discount amount", value: item.discount ?? 0, type: "number", min: 0, step: "0.01" },
      { key: "taxRate", label: "Tax percent", value: item.taxRate ?? 0, type: "number", min: 0, max: 100, step: "0.01" },
    ];
    fields.forEach((field) => {
      const cell = document.createElement("td");
      const input = document.createElement("input");
      input.className = `product-input ${field.className || ""}`.trim();
      input.type = field.type;
      input.value = String(field.value);
      input.setAttribute("aria-label", field.label);
      if (field.min !== undefined) input.min = String(field.min);
      if (field.max !== undefined) input.max = String(field.max);
      if (field.step) input.step = String(field.step);
      if (field.maxLength) input.maxLength = field.maxLength;
      input.addEventListener("input", markChanged);
      cell.append(input);
      row.append(cell);
    });
    const totalCell = document.createElement("td");
    totalCell.className = "line-total";
    totalCell.textContent = "0.00";
    row.append(totalCell);
    const removeCell = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-row";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove product row");
    remove.addEventListener("click", () => {
      row.remove();
      markChanged();
    });
    removeCell.append(remove);
    row.append(removeCell);
    rows.append(row);
    calculate();
    return row;
  };

  const currentData = () => ({
    version: 1,
    shop: $("shop").value.slice(0, 120),
    customer: $("customer").value.slice(0, 120),
    invoice: $("invoice").value.slice(0, 80),
    date: $("date").value,
    received: amount($("received")),
    rows: Array.from(rows.querySelectorAll("tr"), (row) => {
      const [name, quantity, price, discount, taxRate] = row.querySelectorAll("input");
      return {
        name: name.value.slice(0, 120),
        quantity: amount(quantity),
        price: amount(price),
        discount: amount(discount),
        taxRate: Math.min(100, amount(taxRate)),
      };
    }),
  });

  const calculate = () => {
    let subtotal = 0;
    let discountTotal = 0;
    let taxTotal = 0;
    rows.querySelectorAll("tr").forEach((row) => {
      const [, quantityInput, priceInput, discountInput, taxInput] = row.querySelectorAll("input");
      const gross = amount(quantityInput) * amount(priceInput);
      const discount = Math.min(gross, amount(discountInput));
      const taxable = Math.max(0, gross - discount);
      const tax = taxable * Math.min(100, amount(taxInput)) / 100;
      const lineTotal = taxable + tax;
      row.querySelector(".line-total").textContent = money(lineTotal);
      subtotal += gross;
      discountTotal += discount;
      taxTotal += tax;
    });
    const total = subtotal - discountTotal + taxTotal;
    const received = amount($("received"));
    setText("subtotal", money(subtotal));
    setText("discount", money(discountTotal));
    setText("tax", money(taxTotal));
    setText("total", money(total));
    setText("remaining", money(Math.max(0, total - received)));
    setText("change", money(Math.max(0, received - total)));

    setText("preview-shop", $("shop").value.trim() || "Shop");
    setText("preview-number", $("invoice").value);
    setText("preview-date", $("date").value);
    setText("preview-customer", $("customer").value.trim() || "—");
    setText("preview-total", money(total));
    const previewRows = $("preview-rows");
    previewRows.replaceChildren();
    rows.querySelectorAll("tr").forEach((row) => {
      const inputs = row.querySelectorAll("input");
      const previewRow = document.createElement("tr");
      const name = document.createElement("td");
      name.textContent = inputs[0].value.trim() || "Item";
      const quantity = document.createElement("td");
      quantity.textContent = inputs[1].value || "0";
      const lineTotal = document.createElement("td");
      lineTotal.textContent = row.querySelector(".line-total").textContent;
      previewRow.append(name, quantity, lineTotal);
      previewRows.append(previewRow);
    });
  };

  const readInvoices = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.invoices);
    const invoices = stored === null ? [] : JSON.parse(stored);
    if (!Array.isArray(invoices)) throw new Error("invalid store");
    return invoices;
  };
  const refreshSavedInvoices = () => {
    const select = $("saved-invoices");
    select.replaceChildren();
    try {
      readInvoices().forEach((invoice) => {
        if (!invoice || typeof invoice.invoice !== "string") return;
        const option = document.createElement("option");
        option.value = invoice.invoice;
        option.textContent = `${invoice.invoice} · ${invoice.customer || invoice.shop || "Invoice"}`;
        select.append(option);
      });
      if (!select.options.length) {
        const empty = document.createElement("option");
        empty.value = "";
        empty.textContent = "No saved invoices";
        select.append(empty);
      }
    } catch {
      const error = document.createElement("option");
      error.value = "";
      error.textContent = "Saved invoice list unavailable";
      select.append(error);
      status.textContent = "Saved invoice records could not be read. Export any available backup before clearing site data.";
    }
  };

  const normalizeInvoice = (value) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid");
    const str = (item, fallback = "") => typeof item === "string" ? item.slice(0, 120) : fallback;
    if (!Array.isArray(value.rows) || value.rows.length > 100) throw new Error("invalid");
    const number = (item, fallback = 0) => {
      if (item === undefined || item === null) return fallback;
      const parsed = Number(item);
      if (!Number.isFinite(parsed) || parsed < 0) throw new Error("invalid number");
      return parsed;
    };
    const normalizedRows = value.rows.map((item) => {
      const legacy = Array.isArray(item);
      if ((!legacy && (!item || typeof item !== "object")) || (legacy && item.length < 5)) throw new Error("invalid");
      return {
        name: str(legacy ? item[0] : item.name),
        quantity: number(legacy ? item[1] : item.quantity, 1),
        price: number(legacy ? item[2] : item.price),
        discount: number(legacy ? item[3] : item.discount),
        taxRate: Math.min(100, number(legacy ? item[4] : item.taxRate)),
      };
    });
    const invoiceDate = str(value.date);
    if (invoiceDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(invoiceDate)) throw new Error("invalid");
      const date = new Date(`${invoiceDate}T00:00:00.000Z`);
      if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== invoiceDate) throw new Error("invalid");
    }
    return {
      version: 1,
      shop: str(value.shop),
      customer: str(value.customer),
      invoice: str(value.invoice) || newInvoiceNumber(),
      date: invoiceDate || today(),
      received: number(value.received),
      rows: normalizedRows,
    };
  };

  const migrateLegacyStorage = () => {
    let conflict = false;
    try {
      for (const [name, oldKey] of Object.entries(LEGACY_STORAGE_KEYS)) {
        const oldValue = localStorage.getItem(oldKey);
        if (oldValue === null) continue;
        const newKey = STORAGE_KEYS[name];
        const newValue = localStorage.getItem(newKey);
        if (newValue !== null && newValue !== oldValue) {
          conflict = true;
          continue;
        }
        if (newValue === null) {
          localStorage.setItem(newKey, oldValue);
          if (localStorage.getItem(newKey) !== oldValue) throw new Error("migration verification failed");
        }
        localStorage.removeItem(oldKey);
      }
      if (conflict) {
        status.textContent = "Existing DevX Billing data was kept. Conflicting older records were left untouched under the legacy storage keys.";
      }
    } catch {
      status.textContent = "Billing storage migration did not complete. Existing data was preserved where possible; export a backup before clearing browser data.";
    }
  };

  const loadInvoice = (invoice, persisted = false) => {
    const data = normalizeInvoice(invoice);
    $("shop").value = data.shop;
    $("customer").value = data.customer;
    $("invoice").value = data.invoice;
    $("date").value = data.date;
    $("received").value = String(data.received);
    rows.replaceChildren();
    data.rows.forEach(addProduct);
    if (!data.rows.length) addProduct();
    saved = persisted;
    status.textContent = persisted
      ? "Saved invoice loaded. Changes are not saved until you select Save invoice."
      : "Invoice backup loaded. Check the details, then select Save invoice to store it here.";
    calculate();
  };

  const saveInvoice = () => {
    const data = currentData();
    try {
      const invoices = readInvoices();
      const updated = invoices.filter((invoice) => invoice?.invoice !== data.invoice);
      updated.unshift(data);
      localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(updated));
      localStorage.setItem(STORAGE_KEYS.lastInvoice, JSON.stringify(data));
      saved = true;
      status.textContent = "Invoice saved in this browser. Export a backup for a separate copy.";
      refreshSavedInvoices();
    } catch {
      status.textContent = "Invoice could not be saved. Browser storage may be unavailable, full, or contain an invalid invoice record.";
    }
  };

  const exportInvoice = () => {
    const data = currentData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${data.invoice.replace(/[^A-Za-z0-9_-]/g, "_") || "invoice"}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Invoice backup exported to your browser's download location.";
  };
  const exportBackup = () => {
    try {
      const invoices = readInvoices();
      const current = currentData();
      const backup = invoices.filter((invoice) => invoice?.invoice !== current.invoice);
      backup.unshift(saved ? invoices.find((invoice) => invoice?.invoice === current.invoice) || current : current);
      const blob = new Blob([JSON.stringify({ version: 1, invoices: backup }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "devx-billing-backup.json";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = "Saved invoices and the current invoice were exported as a backup.";
    } catch {
      status.textContent = "Could not create a backup. Browser invoice storage may be unavailable or invalid.";
    }
  };

  ["shop", "customer", "date", "received"].forEach((id) => $(id).addEventListener("input", markChanged));
  $("add").addEventListener("click", () => {
    addProduct();
    markChanged();
  });
  $("new-invoice").addEventListener("click", () => {
    const hasContent = $("customer").value.trim() || rows.querySelectorAll("tr").length > 1 || Number($("total").textContent) > 0;
    if (!saved && hasContent && !window.confirm("This invoice has unsaved changes. Start a new invoice anyway?")) return;
    $("invoice").value = newInvoiceNumber();
    $("date").value = today();
    $("customer").value = "";
    $("received").value = "0";
    rows.replaceChildren();
    addProduct();
    saved = false;
    status.textContent = "New invoice ready.";
    calculate();
  });
  $("save").addEventListener("click", saveInvoice);
  $("print").addEventListener("click", () => window.print());
  $("export").addEventListener("click", exportInvoice);
  $("backup").addEventListener("click", exportBackup);
  $("load-selected").addEventListener("click", () => {
    try {
      const invoice = readInvoices().find((item) => item?.invoice === $("saved-invoices").value);
      if (!invoice) {
        status.textContent = "Choose a saved invoice to load.";
        return;
      }
      loadInvoice(invoice, true);
    } catch {
      status.textContent = "The selected invoice could not be read.";
    }
  });
  $("restore-last").addEventListener("click", () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.lastInvoice);
      if (!stored) {
        status.textContent = "No locally saved invoice was found.";
        return;
      }
      loadInvoice(JSON.parse(stored), true);
    } catch {
      status.textContent = "The locally saved invoice is invalid or could not be read.";
    }
  });
  $("restore").addEventListener("click", () => $("restore-file").click());
  $("restore-file").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 1_000_000) {
      status.textContent = "Backup file is too large (maximum 1 MB).";
      return;
    }
    try {
      const backup = JSON.parse(await file.text());
      if (backup && Array.isArray(backup.invoices)) {
        if (backup.version !== 1 || backup.invoices.length > 1000) throw new Error("unsupported backup");
        const imported = backup.invoices.map(normalizeInvoice);
        const importedNumbers = imported.map((invoice) => invoice.invoice);
        if (new Set(importedNumbers).size !== importedNumbers.length) throw new Error("duplicate invoice number");
        const current = readInvoices();
        const merged = [...imported];
        const seen = new Set(importedNumbers);
        current.forEach((savedInvoice) => {
          if (typeof savedInvoice?.invoice === "string" && !seen.has(savedInvoice.invoice)) {
            seen.add(savedInvoice.invoice);
            merged.push(savedInvoice);
          }
        });
        localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(merged));
        if (imported.length) localStorage.setItem(STORAGE_KEYS.lastInvoice, JSON.stringify(imported[0]));
        refreshSavedInvoices();
        status.textContent = `Imported ${imported.length} invoice(s). The current invoice was not changed.`;
      } else {
        loadInvoice(backup);
      }
    } catch {
      status.textContent = "Backup file is invalid, could not be read, or exceeds browser storage.";
    }
  });

  $("delete-data").addEventListener("click", () => {
    if (!window.confirm("Delete all DevX Billing invoices and local billing data from this browser? This cannot be undone. Export a backup first if you need a copy.")) return;
    try {
      [...Object.values(STORAGE_KEYS), ...Object.values(LEGACY_STORAGE_KEYS)].forEach((key) => localStorage.removeItem(key));
      $("invoice").value = newInvoiceNumber();
      $("date").value = today();
      $("customer").value = "";
      $("received").value = "0";
      rows.replaceChildren();
      addProduct();
      saved = false;
      refreshSavedInvoices();
      calculate();
      status.textContent = "DevX Billing data was deleted from this browser.";
    } catch {
      status.textContent = "Some DevX Billing data could not be deleted from browser storage.";
    }
  });

  const enterButton = $("enterfs");
  const exitButton = $("exitfs");
  const syncFullscreen = () => {
    const active = Boolean(document.fullscreenElement) || fallbackFullscreen;
    document.body.classList.toggle("fullscreen-billing", active);
    enterButton.hidden = active;
    exitButton.setAttribute("aria-hidden", String(!active));
    exitButton.tabIndex = active ? 0 : -1;
  };
  enterButton.addEventListener("click", async () => {
    if (!document.documentElement.requestFullscreen) {
      fallbackFullscreen = true;
      syncFullscreen();
      status.textContent = "Browser fullscreen is unavailable. Expanded billing view is active; use Exit Fullscreen to leave.";
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
      status.textContent = "Fullscreen billing workspace enabled. Press Escape or use Exit Fullscreen to leave.";
    } catch {
      fallbackFullscreen = true;
      syncFullscreen();
      status.textContent = "Browser fullscreen was blocked. Expanded billing view is active; use Exit Fullscreen to leave.";
    }
  });
  exitButton.addEventListener("click", async () => {
    if (!document.fullscreenElement) {
      fallbackFullscreen = false;
      syncFullscreen();
      status.textContent = "Fullscreen billing view closed.";
      return;
    }
    try {
      await document.exitFullscreen();
    } catch {
      status.textContent = "Could not exit fullscreen. Press Escape or use the browser's fullscreen controls.";
    }
  });
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) fallbackFullscreen = false;
    syncFullscreen();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && fallbackFullscreen) {
      fallbackFullscreen = false;
      syncFullscreen();
      status.textContent = "Fullscreen billing view closed.";
    }
  });

  migrateLegacyStorage();
  $("invoice").value = newInvoiceNumber();
  $("date").value = today();
  addProduct();
  refreshSavedInvoices();
  syncFullscreen();
  calculate();
  if (window.location.hash === "#fullscreen") enterButton.click();
})();
