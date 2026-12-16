const EventView = {
  renderEvents(events, container) {
    container.textContent = "";

    if (!Array.isArray(events) || events.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "empty-state";
      emptyMessage.textContent =
        "No events match your filters. Try clearing your filters to see all events.";
      container.appendChild(emptyMessage);
      return;
    }

    const fragment = document.createDocumentFragment();
    const dateOptions = {
      weekday: "short",
      month: "short",
      day: "numeric",
    };

    for (const event of events) {
      const card = document.createElement("article");
      card.className = "event-card";

      const title = document.createElement("h3");
      title.textContent = event.title ?? "Untitled Event";

      const badges = document.createElement("div");
      badges.className = "card-badges";

      const categoryPill = document.createElement("span");
      categoryPill.className = "pill pill-category";
      categoryPill.textContent = event.category ?? "General";

      const countdownBadge = document.createElement("span");
      countdownBadge.className = "pill pill-countdown";
      countdownBadge.textContent =
        typeof EventModel !== "undefined" && EventModel.getCountdownLabel
          ? EventModel.getCountdownLabel(event)
          : "";

      badges.append(categoryPill, countdownBadge);

      const formattedDate =
        event.dateObj instanceof Date && !Number.isNaN(event.dateObj.getTime())
          ? event.dateObj.toLocaleDateString(undefined, dateOptions)
          : (event.date ?? "");

      const meta = document.createElement("p");
      meta.className = "event-meta";
      const parts = [formattedDate, event.time, event.location].filter(Boolean);
      meta.textContent = parts.join(" · ");

      const remindBtn = document.createElement("button");
      remindBtn.type = "button";
      remindBtn.className = "remind-btn";
      remindBtn.dataset.id = String(event.id ?? "");
      remindBtn.textContent = "Remind me";

      card.append(title, badges, meta, remindBtn);
      fragment.appendChild(card);
    }

    container.appendChild(fragment);
  },
};
