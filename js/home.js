// This file coordinates the home page: interest chips in localStorage, passes formatted labels to the view, and delegates filter/retry events.

document.addEventListener("DOMContentLoaded", async () => {
  const selectedInterests = [];
  let allEvents = [];

  const chipsContainer = document.getElementById("interest-chips");
  const searchInput = document.getElementById("search-input");
  const categorySelect = document.getElementById("category-select");
  const areaSelect = document.getElementById("area-select");
  const clearFiltersBtn = document.getElementById("clear-filters");
  const eventList = document.getElementById("event-list");
  const resultCount = document.getElementById("result-count");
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

  function syncChipPressedStates() {
    if (!chipsContainer) return;
    const buttons = chipsContainer.querySelectorAll("button[data-category]");
    for (const button of buttons) {
      const category = button.dataset.category;
      const isSelected = selectedInterests.includes(category);
      button.setAttribute("aria-pressed", String(isSelected));
    }
  }

  // Collects current filter controls, attaches countdown labels, and refreshes the card grid and count.
  function applyFilters() {
    if (!eventList) return;

    const criteria = {
      interests: [...selectedInterests],
      category: categorySelect ? categorySelect.value : "all",
      area: areaSelect ? areaSelect.value : "all",
      text: searchInput ? searchInput.value : "",
    };

    const filtered = EventModel.filterEvents(allEvents, criteria).map(
      (event) => ({
        ...event,
        countdownLabel: EventModel.getCountdownLabel(event),
      }),
    );
    EventView.renderEvents(filtered, eventList);

    if (resultCount) {
      resultCount.textContent = `Showing ${filtered.length} of ${allEvents.length} events`;
    }
  }

  if (chipsContainer) {
    chipsContainer.addEventListener("click", (event) => {
      const chip = event.target.closest("button[data-category]");
      if (!chip || !chipsContainer.contains(chip)) {
        return;
      }

      const category = chip.dataset.category;
      if (!category) {
        return;
      }

      const index = selectedInterests.indexOf(category);
      if (index !== -1) {
        const remaining = selectedInterests.filter((item) => item !== category);
        selectedInterests.length = 0;
        selectedInterests.push(...remaining);
      } else {
        selectedInterests.push(category);
      }

      syncChipPressedStates();
      EventModel.saveInterests(selectedInterests);
      applyFilters();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      applyFilters();
    });
  }

  if (categorySelect) {
    categorySelect.addEventListener("change", () => {
      applyFilters();
    });
  }

  if (areaSelect) {
    areaSelect.addEventListener("change", () => {
      applyFilters();
    });
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      if (categorySelect) categorySelect.value = "all";
      if (areaSelect) areaSelect.value = "all";

      selectedInterests.length = 0;
      syncChipPressedStates();
      EventModel.saveInterests(selectedInterests);
      applyFilters();
    });
  }

  if (!eventList) return;

  async function loadPageData() {
    setControlsEnabled(false);
    if (retryButton) retryButton.hidden = true;
    if (statusMessage) statusMessage.textContent = "Loading events...";

    try {
      allEvents = await EventModel.load();

      if (statusMessage) statusMessage.textContent = "";
      setControlsEnabled(true);

      const categories = [
        ...new Set(allEvents.map((ev) => ev.category).filter(Boolean)),
      ].sort();
      const areas = [
        ...new Set(allEvents.map((ev) => ev.neighborhood).filter(Boolean)),
      ].sort();

      EventView.populateSelectOptions(categorySelect, categories);
      EventView.populateSelectOptions(areaSelect, areas);

      try {
      allEvents = await EventModel.load();

      if (statusMessage) statusMessage.textContent = "";
      setControlsEnabled(true);

      const categories = [
        ...new Set(allEvents.map((ev) => ev.category).filter(Boolean)),
      ].sort();
      const areas = [
        ...new Set(allEvents.map((ev) => ev.neighborhood).filter(Boolean)),
      ].sort();

      EventView.populateSelectOptions(categorySelect, categories);
      EventView.populateSelectOptions(areaSelect, areas);

      const allowedCategories = new Set([
        ...Array.from(
          chipsContainer?.querySelectorAll("button[data-category]") ?? [],
        )
          .map((btn) => btn.dataset.category)
          .filter(Boolean),
        ...categories,
      ]);

      const restored = EventModel.loadInterests();
      const validInterests = [...new Set(restored)].filter((category) =>
        allowedCategories.has(category),
      );

      selectedInterests.length = 0;
      selectedInterests.push(...validInterests);

      if (validInterests.length !== restored.length) {
        EventModel.saveInterests(selectedInterests);
      }

      syncChipPressedStates();
      applyFilters();
    }

      applyFilters();
    } catch (error) {
      console.error("Failed to load events:", error);
      if (statusMessage) {
        statusMessage.textContent = "Could not load events right now.";
      }
      if (retryButton) {
        retryButton.hidden = false;
      }
    }
  }

  if (retryButton) {
    retryButton.addEventListener("click", loadPageData);
  }

  await loadPageData();
});
