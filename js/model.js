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
      const rawDays = event.daysFromNow ?? event.daysfromNow ?? 0;
      const offsetDays = Number(rawDays) || 0;
      const dateObj = new Date(todayMidnight);
      dateObj.setDate(todayMidnight.getDate() + offsetDays);

      return {
        ...event,
        dateObj,
      };
    });
  },

  getCountdownLabel(event) {
    const rawDays = event?.daysFromNow ?? event?.daysfromNow ?? 0;
    const days = Number(rawDays) || 0;

    if (days === 0) {
      return "Today";
    }
    if (days === 1) {
      return "Tomorrow";
    }
    return `In ${days} days`;
  },

  saveInterests(interests) {
    localStorage.setItem("interests", JSON.stringify(interests));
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
};