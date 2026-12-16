import { el } from "../dom.js";
import { state } from "../state.js";
import { SHORT_DATE_FORMAT, distanceClass, eventDate, makeText, plural } from "../utils.js";

export function nextEventLabel(club) {
  return `${club.hasUpcoming ? "Próximo" : "Último"}: ${SHORT_DATE_FORMAT.format(eventDate(club.nextEvent))}`;
}

function contactBlock(club) {
  const contact = document.createElement("div");
  contact.className = "club-contact";
  if (club.contacts.length) contact.append(makeText("p", "", `${club.contacts.length === 1 ? "Responsable" : "Responsables"}: ${club.contacts.join(" · ")}`));
  for (const email of club.emails) {
    const link = makeText("a", "", email);
    link.href = `mailto:${email}`;
    contact.append(link);
  }
  return contact;
}

export function renderClubs(onSelectClub) {
  const fragment = document.createDocumentFragment();
  for (const club of state.filteredClubs) {
    const card = document.createElement("article");
    card.className = "club-card";
    const heading = document.createElement("div");
    heading.append(makeText("h3", "", club.name), makeText("span", "club-count", plural(club.events.length, "brevet", "brevets")));
    card.append(heading);
    if (club.acpCodes.length) card.append(makeText("p", "club-code-line", `ACP ${club.acpCodes.join(" · ")}`));
    card.append(makeText("p", "club-meta", club.locations.join(" · ")));
    if (club.contacts.length || club.emails.length) card.append(contactBlock(club));
    const distances = document.createElement("div");
    distances.className = "club-distances";
    distances.append(...club.distances.map((distance) => makeText("span", distanceClass(distance), `${distance}`)));
    card.append(distances);
    const footer = document.createElement("footer");
    const button = makeText("button", "text-action", "Ver calendario →");
    button.type = "button";
    button.addEventListener("click", () => onSelectClub(club.name));
    footer.append(makeText("span", "", nextEventLabel(club)), button);
    card.append(footer);
    fragment.append(card);
  }
  el.clubGrid.replaceChildren(fragment);
  el.clubsEmpty.hidden = state.filteredClubs.length !== 0;
}
