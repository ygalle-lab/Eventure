// This file loads sample event data with fetch, computes relative day helpers, and runs filter logic independent of the DOM.

const EventModel = {
  async load() {
    const response = await fetch("data/events.json");
    if (!response.ok) {
      throw new Error(`Failed to load events: ${response.status}`);
    }

    const events = await response.json();
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);

    return events.map((event) => {
      const offsetDays = Number(event?.daysFromNow) || 0;
      const dateObj = new Date(todayMidnight);
      dateObj.setDate(todayMidnight.getDate() + offsetDays);

      return {
        ...event,
        dateObj,
      };
    });
  },

  // Normalizes an event's relative day offset to a finite number or null when missing.
  getDaysUntil(event) {
    if (!event) {
      return null;
    }

    if (
      typeof event.daysFromNow === "number" &&
      Number.isFinite(event.daysFromNow)
    ) {
      return event.daysFromNow;
    }

    const parsed = Number(event.daysFromNow);
    return Number.isFinite(parsed) ? parsed : null;
  },

  // Formats an event's relative day offset into a display label such as "Today" or "In X days".
  getCountdownLabel(event) {
    const days = this.getDaysUntil(event);
    if (days === null) {
      return "";
    }
    if (days === 0) {
      return "Today";
    }
    if (days === 1) {
      return "Tomorrow";
    }
    if (days > 1) {
      return `In ${days} days`;
    }
    return "";
  },

  getNextSevenDays(events) {
    if (!Array.isArray(events)) {
      return [];
    }

    return events.filter((event) => {
      const days = this.getDaysUntil(event);
      return (
        typeof days === "number" &&
        Number.isFinite(days) &&
        days >= 0 &&
        days <= 6
      );
    });
  },

  saveInterests(interests) {
    try {
      const normalized = Array.isArray(interests)
        ? [...new Set(interests.filter(Boolean))]
        : [];
      localStorage.setItem("interests", JSON.stringify(normalized));
    } catch (error) {
      console.error("Failed to save interests:", error);
    }
  },

  loadInterests() {
    try {
      const raw = localStorage.getItem("interests");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  },

  // Returns events matching all selected interests, category, area, and search-text criteria.
  filterEvents(events, criteria = {}) {
    if (!Array.isArray(events)) {
      return [];
    }

    const interests = Array.isArray(criteria.interests)
      ? criteria.interests
      : [];
    const category = criteria.category ?? "all";
    const area = criteria.area ?? "all";
    const queryText = String(criteria.text ?? "")
      .trim()
      .toLowerCase();

    return events.filter((event) => {
      const interestOk =
        interests.length === 0 || interests.includes(event.category);
      const categoryOk = category === "all" || event.category === category;
      const areaOk = area === "all" || event.neighborhood === area;
      const textOk =
        queryText === "" ||
        String(event.title ?? "")
          .toLowerCase()
          .includes(queryText);

      return interestOk && categoryOk && areaOk && textOk;
    });
  },

  // Collects event counts into a map keyed by category name.
  countByCategory(events) {
    const counts = {};
    if (!Array.isArray(events)) {
      return counts;
    }

    events.forEach((event) => {
      const category = event?.category;
      if (!category) return;
      counts[category] = (counts[category] || 0) + 1;
    });

    return counts;
  },

  getUniqueValues(events, key) {
    if (!Array.isArray(events) || !key) {
      return [];
    }

    return [
      ...new Set(events.map((event) => event?.[key]).filter(Boolean)),
    ].sort();
  },

  getTopCategory(counts) {
    if (!counts || typeof counts !== "object") {
      return null;
    }

    const keys = Object.keys(counts);
    if (keys.length === 0) {
      return null;
    }

    return keys.reduce((topKey, currentKey) => {
      return counts[currentKey] > counts[topKey] ? currentKey : topKey;
    }, keys[0]);
  },

  getUniqueValues(events, key) {
    if (!Array.isArray(events) || !key) {
      return [];
    }

    return [
      ...new Set(events.map((event) => event?.[key]).filter(Boolean)),
    ].sort();
  },

  sumRsvps(events, interests = []) {
    if (!Array.isArray(events)) {
      return 0;
    }

    const hasInterests = Array.isArray(interests) && interests.length > 0;
    const targetEvents = hasInterests
      ? events.filter((event) => interests.includes(event?.category))
      : events;

    return targetEvents.reduce((total, event) => {
      const count = Number(event?.rsvpCount) || 0;
      return total + count;
    }, 0);
  },
};
