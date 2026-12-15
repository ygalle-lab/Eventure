document.addEventListener("DOMContentLoaded", async () => {
  const eventList = document.getElementById("event-list");
  const statusMessage = document.getElementById("status-message");
  const retryButton = document.getElementById("retry-button");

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