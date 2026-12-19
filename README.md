# Eventure 

## Purpose:
Eventure is an app for UMD students to explore campus events and find events tailored to their interests. 

## How to use Eventure:
- **Home (`index.html`):** Select interest chips to filter events (saved in `localStorage`), narrow by category or area, or search by event name. Event cards animate in with GSAP and respect `prefers-reduced-motion`.
- **Map (`map.html`):** Filter by category or area to view event locations on a Leaflet map with accessible marker titles/alt text and popups.
- **Stats (`stats.html`):** View a Chart.js bar chart of events by category (with a companion table fallback), plus highlights for the next seven days, top category, and RSVP totals (`All RSVPs` or `RSVPs for your interests` when interests are saved).
- **About (`about.html`):** Read who Eventure is curated for, how it was built, and sample-data notes.

Creator of Eventure:
HCIM student Yasmeen Galle created Eventure for other UMD students to find events that interest them. Yasmeen created this app in INST630 for a final project.

## Run Locally
Since the app fetches `data/events.json`, serve it over HTTP rather than opening the HTML files directly:

```bash
python3 -m http.server 8000
```