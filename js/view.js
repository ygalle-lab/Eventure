// This file is responsible for DOM rendering, shared select population, and accessible GSAP card transitions.

const EventView = {
  populateSelectOptions(selectEl, values) {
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
  },

  // Plays a staggered GSAP entrance on event cards unless reduced motion is requested.
  animateCards(container) {
    if (!container || typeof gsap === "undefined") {
      return;
    }

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      return;
    }

    const cards = container.querySelectorAll(".event-card");
    if (cards.length === 0) {
      return;
    }

    gsap.killTweensOf(cards);
    gsap.fromTo(
      cards,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.28,
        stagger: 0.035,
        ease: "power2.out",
        clearProps: "transform,opacity",
      },
    );
  },

  // Builds event cards, empty states, and badges in the target container and triggers card animations.
  renderEvents(events, container) {
    if (!container) return;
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
      countdownBadge.textContent = event.countdownLabel ?? "";

      badges.append(categoryPill, countdownBadge);

      const formattedDate =
        event.dateObj instanceof Date && !Number.isNaN(event.dateObj.getTime())
          ? event.dateObj.toLocaleDateString(undefined, dateOptions)
          : "";

      const meta = document.createElement("p");
      meta.className = "event-meta";
      const parts = [formattedDate, event.time, event.location].filter(Boolean);
      meta.textContent = parts.join(" · ");

      card.append(title, badges, meta);

      fragment.appendChild(card);
    }

    container.appendChild(fragment);
    this.animateCards(container);
  },
};
