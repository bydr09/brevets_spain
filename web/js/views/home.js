import { SEASON } from "../config.js";
import { el } from "../dom.js";
import { state } from "../state.js";
import { SHORT_DATE_FORMAT, distanceClass, eventDate, makeText, plural } from "../utils.js";
import { nextEventLabel } from "./clubs.js";

const HOME_ITEMS = 4;

function dateRow(event) {
  const row = document.createElement("div");
  row.className = "directory-row date-row";
  const date = makeText("time", "directory-date", SHORT_DATE_FORMAT.format(eventDate(event)));
  date.dateTime = event.date;
  const detail = document.createElement("div");
  detail.append(makeText("strong", "", event.start_locality), makeText("small", "", event.organizer));
  row.append(date, detail, makeText("span", `directory-distance ${distanceClass(event.distance_km)}`, `${event.distance_km} km`));
  return row;
}

function clubRow(club, onSelectClub) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "directory-row club-row";
  const detail = document.createElement("div");
  detail.append(makeText("strong", "", club.name), makeText("small", "", nextEventLabel(club)));
  row.append(detail, makeText("span", "club-event-count", plural(club.events.length, "brevet", "brevets")));
  row.addEventListener("click", () => onSelectClub(club.name));
  return row;
}

export function renderHome(onSelectClub) {
  const upcoming = state.events.filter((event) => event.date >= state.today);
  const seasonStarted = upcoming.length < state.events.length;
  el.homeDateEyebrow.textContent = seasonStarted ? "Próximas pruebas" : "Orden cronológico";
  if (upcoming.length) {
    el.homeDateList.replaceChildren(...upcoming.slice(0, HOME_ITEMS).map(dateRow));
  } else {
    el.homeDateList.replaceChildren(makeText("p", "directory-empty", `La temporada ${SEASON} ha terminado.`));
  }
  el.homeClubList.replaceChildren(...state.clubs.slice(0, HOME_ITEMS).map((club) => clubRow(club, onSelectClub)));
  el.homeEventCount.textContent = plural(state.events.length, "prueba", "pruebas");
  el.homeClubCount.textContent = plural(state.clubs.length, "club", "clubes");
}
