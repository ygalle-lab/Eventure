document.addEventListener("DOMContentLoaded", async () => {
  const selectedInterests = [];
  let allEvents = [];

  const chipsContainer = document.getElementById("interest-chips");
  const showMyEventsBtn = document.getElementById("show-my-events");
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

  if (resultCount) {
    resultCount.setAttribute("aria-live", "polite");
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

  function populateSelectOptions(selectEl, values) {
    if (!selectEl) return;
    const firstOption = selectEl.querySelector('option[value="all"]');
    selectEl.textContent = "";
    if (firstOption) {
      selectEl.appendChild(firstOption);
    }

    for (const value of values) {
      if (!value) continue;
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      selectEl.appendChild(option);
    }
  }

  function applyFilters() {
    if (!eventList) return;

    const criteria = {
      interests: [...selectedInterests],
      category: categorySelect ? categorySelect.value : "all",
      area: areaSelect ? areaSelect.value : "all",
      text: searchInput ? searchInput.value : "",
    };

    const filtered = EventModel.filterEvents(allEvents, criteria);
    EventView.renderEvents(filtered, eventList);

    if (resultCount) {
      resultCount.textContent = `Showing ${filtered.length} of ${allEvents.length} events`;
    }
  }

  const restored = EventModel.loadInterests();
  selectedInterests.length = 0;
  selectedInterests.push(...new Set(restored));
  syncChipPressedStates();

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

  if (showMyEventsBtn) {
    showMyEventsBtn.addEventListener("click", () => {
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

      populateSelectOptions(categorySelect, categories);
      populateSelectOptions(areaSelect, areas);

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
