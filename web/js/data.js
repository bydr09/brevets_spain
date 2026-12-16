import { DATA_URL } from "./config.js";
import { safeExternalUrl } from "./utils.js";

export async function loadEvents() {
  const response = await fetch(DATA_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const events = await response.json();
  return events.sort((a, b) => a.date.localeCompare(b.date) || a.organizer.localeCompare(b.organizer, "es"));
}

export function eventWebsite(event) {
  return safeExternalUrl(event.organizer_url)
    || safeExternalUrl(event.detail_source_url)
    || safeExternalUrl(event.event_url);
}

const byName = (a, b) => a.localeCompare(b, "es");

// Groups the (date-sorted) events by organizer. `nextEvent` is the first event on or
// after `today`; once the club has no events left it falls back to the last one.
export function aggregateClubs(events, today) {
  const clubs = new Map();
  for (const event of events) {
    if (!clubs.has(event.organizer)) {
      clubs.set(event.organizer, { name: event.organizer, acpCodes: new Set(), locations: new Set(), distances: new Set(), contacts: new Set(), emails: new Set(), events: [] });
    }
    const club = clubs.get(event.organizer);
    if (event.acp_code) club.acpCodes.add(event.acp_code);
    club.locations.add(event.start_locality);
    club.distances.add(event.distance_km);
    if (event.ride_organizer) club.contacts.add(event.ride_organizer);
    if (event.organizer_email) club.emails.add(event.organizer_email);
    club.events.push(event);
  }
  return [...clubs.values()].map((club) => {
    const upcoming = club.events.find((event) => event.date >= today);
    return {
      ...club,
      acpCodes: [...club.acpCodes].sort(),
      locations: [...club.locations].sort(byName),
      distances: [...club.distances].sort((a, b) => a - b),
      contacts: [...club.contacts].sort(byName),
      emails: [...club.emails].sort(byName),
      nextEvent: upcoming || club.events.at(-1),
      hasUpcoming: Boolean(upcoming),
    };
  }).sort((a, b) => byName(a.name, b.name));
}
