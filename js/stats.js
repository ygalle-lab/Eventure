// This file coordinates stats summaries, dynamic RSVP framing, and the Chart.js bar chart paired with an accessible HTML table fallback.

document.addEventListener("DOMContentLoaded", async () => {
  const canvas = document.getElementById("category-chart");
  const tableBody = document.getElementById("category-table-body");
  const statWeek = document.getElementById("stat-week");
  const statTop = document.getElementById("stat-top");
  const statRsvp = document.getElementById("stat-rsvp");
  const rsvpTotal = document.getElementById("rsvp-total");
  const statusEl = document.getElementById("status-message");
  const retryBtn = document.getElementById("retry-button");
  const controls = document.querySelectorAll(
    "#main input, #main select, #main button:not(#retry-button)",
  );

  function setControlsEnabled(enabled) {
    controls.forEach((control) => {
      control.disabled = !enabled;
    });
  }

  let categoryChart = null;

  function setStatus(message, showRetry = false) {
    if (statusEl) {
      statusEl.textContent = message;
    }
    if (retryBtn) {
      retryBtn.hidden = !showRetry;
    }
  }

  function renderCategorySummaryText(counts) {
    const summaryEl = document.getElementById("category-summary-text");
    if (!summaryEl) return;

    const entries = Object.entries(counts);
    if (entries.length === 0) {
      summaryEl.textContent = "No event category counts available.";
      return;
    }

    const parts = entries.map(([category, count]) => `${category}: ${count}`);
    summaryEl.textContent = `Events by category: ${parts.join(", ")}.`;
  }

  function renderCategoryTable(labels, values) {
    if (!tableBody) return;
    tableBody.textContent = "";

    labels.forEach((label, index) => {
      const row = document.createElement("tr");

      const categoryCell = document.createElement("td");
      categoryCell.textContent = label;

      const countCell = document.createElement("td");
      countCell.textContent = String(values[index]);

      row.append(categoryCell, countCell);
      tableBody.appendChild(row);
    });
  }

  function renderCategoryChart(counts) {
    const labels = Object.keys(counts);
    const data = Object.values(counts);

    renderCategoryTable(labels, data);

    if (typeof Chart === "undefined") {
      setStatus(
        "Chart library could not be loaded. Showing summary table and stats instead.",
      );
      return;
    }

    if (!canvas) return;

    if (categoryChart) {
      categoryChart.destroy();
      categoryChart = null;
    }

    categoryChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Events",
            data,
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false,
        },
        plugins: {
          title: {
            display: true,
            text: "Campus Events by Category",
          },
          tooltip: {
            enabled: true,
            events: [
              "mousemove",
              "mouseout",
              "click",
              "touchstart",
              "touchmove",
            ],
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
            },
            title: {
              display: true,
              text: "Number of Events",
            },
          },
        },
      },
    });
  }

  async function loadAndRenderStats() {
    setControlsEnabled(false);
    setStatus("Loading events...", false);

    try {
      const events = await EventModel.load();
      const savedInterests = EventModel.loadInterests();
      const hasSavedInterests =
        Array.isArray(savedInterests) && savedInterests.length > 0;
      const rsvpLabel = hasSavedInterests
        ? "RSVPs for your interests"
        : "All RSVPs";
      const totalRsvps = EventModel.sumRsvps(events, savedInterests);

      setStatus("", false);
      setControlsEnabled(true);

      const counts = EventModel.countByCategory(events);
      renderCategorySummaryText(counts);
      const upcomingWeek = EventModel.getNextSevenDays(events);
      const topCategory = EventModel.getTopCategory(counts);

      if (statWeek) {
        statWeek.textContent = String(upcomingWeek.length);
      }
      if (statTop) {
        statTop.textContent = topCategory ?? "None";
      }
      if (statRsvp) {
        statRsvp.textContent = String(totalRsvps);
      }
      if (rsvpTotal) {
        rsvpTotal.textContent = rsvpLabel;
      }

      renderCategoryChart(counts);
    } catch (error) {
      console.error("Failed to load stats:", error);
      setStatus("Could not load event statistics right now.", true);
    }
  }

  if (retryBtn) {
    retryBtn.addEventListener("click", loadAndRenderStats);
  }

  await loadAndRenderStats();
});
