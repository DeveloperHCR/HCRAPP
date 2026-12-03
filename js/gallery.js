(() => {
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const dialog = document.getElementById("gallery-viewer");
  const viewerImage = document.getElementById("viewer-image");
  const zoom = document.getElementById("viewer-zoom");
  let activeFilter = "All";
  let visibleItems = galleryItems;
  let selectedIndex = 0;

  const updateItems = () => {
    visibleItems = galleryItems.filter((item) => activeFilter === "All" || item.dataset.category === activeFilter);
    galleryItems.forEach((item) => { item.hidden = !visibleItems.includes(item); });
    document.getElementById("gallery-empty").hidden = visibleItems.length > 0;
  };
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
      updateItems();
    });
  });

  const showImage = (index) => {
    if (!visibleItems.length) return;
    selectedIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[selectedIndex];
    const sourceImage = item.querySelector("img");
    viewerImage.src = sourceImage.currentSrc || sourceImage.src;
    viewerImage.alt = sourceImage.alt;
    document.getElementById("viewer-caption").textContent = item.dataset.caption || sourceImage.alt;
    document.getElementById("viewer-count").textContent = `${selectedIndex + 1} of ${visibleItems.length} · ${item.dataset.category}`;
    document.getElementById("viewer-prev").disabled = visibleItems.length < 2;
    document.getElementById("viewer-next").disabled = visibleItems.length < 2;
    zoom.value = "1";
    viewerImage.style.transform = "scale(1)";
  };

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      showImage(visibleItems.indexOf(item));
      if (!dialog.open) dialog.showModal();
    });
  });
  document.getElementById("viewer-close").addEventListener("click", () => dialog.close());
  document.getElementById("viewer-prev").addEventListener("click", () => showImage(selectedIndex - 1));
  document.getElementById("viewer-next").addEventListener("click", () => showImage(selectedIndex + 1));
  zoom.addEventListener("input", () => {
    viewerImage.style.transform = `scale(${zoom.value})`;
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showImage(selectedIndex - 1);
    if (event.key === "ArrowRight") showImage(selectedIndex + 1);
  });
  dialog.addEventListener("close", async () => {
    viewerImage.removeAttribute("src");
    if (document.fullscreenElement === dialog) {
      try {
        await document.exitFullscreen();
      } catch {
        document.getElementById("viewer-count").textContent = "Could not exit fullscreen. Use browser controls.";
      }
    }
  });
  document.getElementById("viewer-fullscreen").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === dialog) {
        await document.exitFullscreen();
      } else if (dialog.requestFullscreen) {
        await dialog.requestFullscreen();
      } else {
        document.getElementById("viewer-count").textContent = "Fullscreen is not supported by this browser.";
      }
    } catch {
      document.getElementById("viewer-count").textContent = "Could not change fullscreen mode.";
    }
  });
  updateItems();
})();
