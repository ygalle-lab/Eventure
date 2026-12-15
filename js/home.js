document.addEventListener("DOMContentLoaded", async () => {
  const selectedInterests = [];

  const chipsContainer = document.getElementById("interest-chips");
  const eventList = document.getElementById("event-list");
  const statusMessage = document.getElementById("status-message");
  const retryButton = document.getElementById("retry-button");

  function syncChipPressedStates() {
    if (!chipsContainer) return;
    const buttons = chipsContainer.querySelectorAll("button[data-category]");
    for (const button of buttons) {
      const category = button.dataset.category;
      const isSelected = selectedInterests.includes(category);
      button.setAttribute("aria-pressed", String(isSelected));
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
    });
  }

  const restored = EventModel.loadInterests();
  selectedInterests.length = 0;
  selectedInterests.push(...new Set(restored));
  syncChipPressedStates();

  if (!eventList) return;

  try {
    const events = await EventModel.load();
    if (statusMessage) statusMessage.textContent = "";
    if (retryButton) retryButton.hidden = true;
    EventView.renderEvents(events, eventList);
  } catch (error) {
    if (statusMessage) {
      statusMessage.textContent = "Could not load events right now.";
    }
    if (retryButton) {
      retryButton.hidden = false;
    }
  }
});