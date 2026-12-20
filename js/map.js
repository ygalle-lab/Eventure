// This file is responsible for managing the Leaflet/OpenStreetMap campus view, clearing prior marker layers on filter changes and keeping accessible marker labels.

document.addEventListener("DOMContentLoaded", async () => {
  const categorySelect = document.getElementById("map-category-select");
  const areaSelect = document.getElementById("map-area-select");
  const resultCount = document.getElementById("map-result-count");
  const statusMessage = document.getElementById("status-message");
  const retryButton = document.getElementById("retry-button");
  const controls = document.querySelectorAll(
    "#main input, #main select, #main button:not(#retry-button)",
  );

  function setControlsEnabled(enabled) {
    controls.forEach((control) => {
      control.disabled = !enabled;
    });
  }

  function showLoadError(message) {
    if (statusMessage) {
      statusMessage.textContent = message;
    }
    if (retryButton) {
      retryButton.hidden = false;
    }
  }

  function clearLoadError() {
    if (statusMessage) {
      statusMessage.textContent = "";
    }
    if (retryButton) {
      retryButton.hidden = true;
    }
  }

  if (retryButton) {
    retryButton.addEventListener("click", () => {
      if (typeof L === "undefined") {
        window.location.reload();
        return;
      }
      loadMapEvents();
    });
  }

  if (typeof L === "undefined") {
    showLoadError(
      "Map library could not be loaded. Check your connection and try again.",
    );
    return;
  }

  const mapContainer = document.getElementById("map");
  if (!mapContainer) {
    return;
  }

  const map = L.map("map").setView([38.987, -76.942], 15);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  const markerLayer = L.layerGroup().addTo(map);

  let allEvents = [];

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  // Clears previous map pins and plots accessible markers with popups for the filtered events.
  function drawMarkers(events) {
    markerLayer.clearLayers();
    const points = [];

    for (const event of events) {
      if (typeof event.lat !== "number" || typeof event.lng !== "number") {
        continue;
      }

      const countdown = EventModel.getCountdownLabel(event);
      const popupHtml = `
        <div>
          <strong>${escapeHtml(event.title)}</strong><br>
          <span>Category: ${escapeHtml(event.category)}</span><br>
          <span>When: ${escapeHtml(countdown)}</span><br>
          <span>Location: ${escapeHtml(event.location)}</span>
        </div>
      `;

      const markerTitle = event.title ?? "Campus event";
      L.marker([event.lat, event.lng], {
        title: markerTitle,
        alt: markerTitle,
      })
        .bindPopup(popupHtml)
        .addTo(markerLayer);

        points.push([event.lat, event.lng]);
    }

    if (points.length > 0) {
      map.fitBounds(L.latLngBounds(points), {
        padding: [30, 30],
        maxZoom: 16,
      });
    }
  }

  function updateMapView() {
    const criteria = {
      interests: [],
      category: categorySelect ? categorySelect.value : "all",
      area: areaSelect ? areaSelect.value : "all",
      text: "",
    };

    const filtered = EventModel.filterEvents(allEvents, criteria);
    drawMarkers(filtered);

    if (resultCount) {
      resultCount.textContent = `Showing ${filtered.length} of ${allEvents.length} events on map`;
    }
  }

  async function loadMapEvents() {
    setControlsEnabled(false);
    clearLoadError();
    if (statusMessage) {
      statusMessage.textContent = "Loading events...";
    }

    try {
      allEvents = await EventModel.load();

      clearLoadError();
      setControlsEnabled(true);

      const categories = EventModel.getUniqueValues(allEvents, "category");
      const areas = EventModel.getUniqueValues(allEvents, "neighborhood");

      EventView.populateSelectOptions(categorySelect, categories);
      EventView.populateSelectOptions(areaSelect, areas);

      updateMapView();
    } catch (error) {
      console.error("Failed to load map events:", error);
      showLoadError("Could not load map events right now.");
    }
  }

  if (categorySelect) {
    categorySelect.addEventListener("change", updateMapView);
  }

  if (areaSelect) {
    areaSelect.addEventListener("change", updateMapView);
  }

  await loadMapEvents();
});
