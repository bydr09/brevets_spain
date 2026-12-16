import { SEASON } from "../config.js";
import { el } from "../dom.js";
import { state } from "../state.js";
import { distanceClass, makeText } from "../utils.js";

function shortClub(name) {
  return name.replace(/club ciclista/gi, "CC").replace(/randonneurs?/gi, "Rand.").replace(/pe(ñ|ny)a cicloturista/gi, "PC").trim();
}

function eventItem(event) {
  const item = document.createElement("div");
  item.className = `calendar-event ${distanceClass(event.distance_km)}${event.is_600_plus_8000m ? " extreme" : ""}${event.date < state.today ? " past" : ""}`;
  item.title = `${event.organizer} · ${event.distance_km} km · ${event.start_locality}`;
  item.append(makeText("strong", "", event.is_600_plus_8000m ? "600E" : `${event.distance_km} km`), makeText("span", "", ` · ${shortClub(event.organizer)}`));
  return item;
}

export function renderCalendar() {
  const month = state.month;
  const daysInMonth = new Date(Date.UTC(SEASON, month + 1, 0)).getUTCDate();
  const mondayOffset = (new Date(Date.UTC(SEASON, month, 1)).getUTCDay() + 6) % 7;
  const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
  const monthPrefix = `${SEASON}-${String(month + 1).padStart(2, "0")}-`;
  const byDay = new Map();
  for (const event of state.filtered) {
    if (!event.date.startsWith(monthPrefix)) continue;
    const day = Number(event.date.slice(8, 10));
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push(event);
  }

  const fragment = document.createDocumentFragment();
  el.calendarGrid.style.setProperty("--calendar-weeks", cellCount / 7);
  for (let cell = 0; cell < cellCount; cell += 1) {
    const day = cell - mondayOffset + 1;
    const inMonth = day >= 1 && day <= daysInMonth;
    const dayEvents = byDay.get(day) || [];
    const isToday = inMonth && `${monthPrefix}${String(day).padStart(2, "0")}` === state.today;
    const container = document.createElement("div");
    container.className = `calendar-day${inMonth ? "" : " outside"}${dayEvents.length ? " has-events" : ""}${isToday ? " today" : ""}`;
    if (inMonth) {
      container.append(makeText("span", "day-number", day));
      const eventList = document.createElement("div");
      eventList.className = `calendar-events${dayEvents.length >= 6 ? " dense" : ""}`;
      eventList.append(...dayEvents.map(eventItem));
      container.append(eventList);
    }
    fragment.append(container);
  }
  el.calendarGrid.replaceChildren(fragment);
  el.calendarMonth.value = month;
  el.previousMonth.disabled = month === 0;
  el.nextMonth.disabled = month === 11;
}
