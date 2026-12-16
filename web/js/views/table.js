import { eventWebsite } from "../data.js";
import { el } from "../dom.js";
import { state } from "../state.js";
import { DATE_FORMAT, WEEKDAY_FORMAT, distanceClass, eventDate, formatDistance, makeText } from "../utils.js";

function distanceCell(event) {
  const cell = document.createElement("td");
  const extreme = event.is_600_plus_8000m;
  cell.append(makeText("span", `distance-badge ${distanceClass(event.distance_km)}${extreme ? " extreme" : ""}`, extreme ? "600E" : formatDistance(event.distance_km)));
  if (extreme) cell.append(makeText("span", "extreme-mark", "+8.000 m D+"));
  return cell;
}

function linkCell(event) {
  const cell = document.createElement("td");
  const url = eventWebsite(event);
  if (url) {
    const link = makeText("a", "club-link", "Más información ↗");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    cell.append(link);
  } else {
    cell.append(makeText("span", "no-link", "—"));
  }
  return cell;
}

export function renderTable() {
  const fragment = document.createDocumentFragment();
  for (const event of state.filtered) {
    const row = document.createElement("tr");
    if (event.date < state.today) row.className = "past";
    const date = document.createElement("td");
    date.className = "date-cell";
    date.append(makeText("strong", "", DATE_FORMAT.format(eventDate(event)).replace(".", "")), makeText("span", "", WEEKDAY_FORMAT.format(eventDate(event))));
    const place = document.createElement("td");
    place.className = "place-cell";
    place.append(makeText("strong", "", event.start_locality), makeText("span", "", [event.province, event.autonomous_community].filter(Boolean).join(" · ")));
    row.append(makeText("td", "club-cell", event.organizer), date, distanceCell(event), place, linkCell(event));
    fragment.append(row);
  }
  el.tableBody.replaceChildren(fragment);
  el.tableEmpty.hidden = state.filtered.length !== 0;
}
