import { MONTH_NAMES, SEASON, VIEW_STORAGE_KEY } from "./config.js";
import { aggregateClubs, loadEvents } from "./data.js";
import { el, panels } from "./dom.js";
import { state } from "./state.js";
import { addOption, formatDistance, normalized, plural, unique } from "./utils.js";
import { renderCalendar } from "./views/calendar.js";
import { renderClubs } from "./views/clubs.js";
import { renderHome } from "./views/home.js";
import { renderTable } from "./views/table.js";

function fillControls() {
  unique(state.events.map((event) => event.distance_km)).sort((a, b) => a - b)
    .forEach((distance) => addOption(el.distance, distance, formatDistance(distance)));
  unique(state.events.map((event) => event.organizer))
    .forEach((organizer) => addOption(el.organizer, organizer, organizer));
  unique(state.events.map((event) => event.autonomous_community))
    .forEach((territory) => addOption(el.territory, territory, territory));
  MONTH_NAMES.forEach((month, index) => {
    addOption(el.month, String(index + 1).padStart(2, "0"), month);
    addOption(el.calendarMonth, index, `${month} ${SEASON}`);
  });
}

function applyFilters() {
  const query = normalized(el.search.value.trim());
  state.filtered = state.events.filter((event) => {
    const searchable = normalized(`${event.name} ${event.organizer} ${event.start_locality} ${event.province} ${event.autonomous_community}`);
    return (!query || searchable.includes(query))
      && (!el.distance.value || String(event.distance_km) === el.distance.value)
      && (!el.month.value || event.date.slice(5, 7) === el.month.value)
      && (!el.territory.value || event.autonomous_community === el.territory.value)
      && (!el.organizer.value || event.organizer === el.organizer.value);
  });
  state.filteredClubs = state.clubs.filter((club) => !query || normalized([
    club.name, ...club.acpCodes, ...club.locations, ...club.contacts, ...club.emails,
  ].join(" ")).includes(query));
  if (el.month.value) state.month = Number(el.month.value) - 1;
  render();
}

function setMonth(month) {
  state.month = month;
  el.month.value = String(month + 1).padStart(2, "0");
  applyFilters();
}

function showClubEvents(clubName) {
  el.organizer.value = clubName;
  applyFilters();
  switchView("table");
}

function render() {
  renderTable();
  renderCalendar();
  renderClubs(showClubEvents);
  updateResultCount();
}

function updateResultCount() {
  if (state.view === "home") el.count.textContent = `Calendario oficial ${SEASON}`;
  else if (state.view === "clubs") el.count.textContent = plural(state.filteredClubs.length, "club", "clubes");
  else el.count.textContent = plural(state.filtered.length, "brevet", "brevets");
}

function switchView(view, persist = true, pushHistory = true) {
  if (!panels[view]) return;
  state.view = view;
  if (persist) try { localStorage.setItem(VIEW_STORAGE_KEY, view); } catch { /* no disponible */ }
  const targetHash = `#${view}`;
  if (pushHistory && window.location.hash !== targetHash) {
    window.history.pushState({ view }, "", targetHash);
  }
  document.querySelectorAll(".view-button").forEach((button) => {
    const selected = button.dataset.view === view;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", selected);
  });
  Object.entries(panels).forEach(([name, panel]) => {
    const selected = name === view;
    panel.classList.toggle("active", selected);
    panel.hidden = !selected;
  });
  el.workspace.classList.toggle("event-mode", ["table", "calendar"].includes(view));
  el.workspace.classList.toggle("clubs-mode", view === "clubs");
  el.workspace.classList.toggle("content-mode", view === "home");
  el.search.placeholder = view === "clubs" ? "Buscar club o localidad" : "Buscar club o población";
  updateResultCount();
}

// Current month while the season is running; otherwise the month of its first event.
function initialMonth() {
  if (state.today.startsWith(`${SEASON}-`) && state.events.some((event) => event.date >= state.today)) {
    return Number(state.today.slice(5, 7)) - 1;
  }
  return Math.max(0, Number(state.events[0].date.slice(5, 7)) - 1);
}

function initialView() {
  let savedView = "home";
  try { savedView = localStorage.getItem(VIEW_STORAGE_KEY) || "home"; } catch { /* no disponible */ }
  const hashView = window.location.hash.slice(1);
  if (panels[hashView]) return hashView;
  return panels[savedView] ? savedView : "home";
}

function fillSeasonText() {
  document.querySelectorAll("[data-season]").forEach((node) => { node.textContent = SEASON; });
  document.title = `Brevets España ${SEASON}`;
}

async function init() {
  fillSeasonText();
  try {
    state.events = await loadEvents();
    state.filtered = [...state.events];
    state.clubs = aggregateClubs(state.events, state.today);
    state.filteredClubs = [...state.clubs];
    state.month = initialMonth();
    el.eventTotal.textContent = state.events.length;
    el.clubTotal.textContent = state.clubs.length;
    el.monthTotal.textContent = new Set(state.events.map((event) => event.date.slice(5, 7))).size;
    fillControls();
    renderHome(showClubEvents);
    render();
    const view = initialView();
    window.history.replaceState({ view }, "", `${window.location.search}#${view}`);
    switchView(view, false, false);
  } catch (error) {
    console.error(error);
    el.count.textContent = "Error al cargar los datos";
    el.tableEmpty.hidden = false;
    el.tableEmpty.textContent = "No se pudo cargar el calendario.";
  }
}

document.querySelectorAll(".view-button").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
document.querySelectorAll("[data-go-view]").forEach((button) => button.addEventListener("click", (event) => { event.preventDefault(); switchView(button.dataset.goView); }));
el.form.addEventListener("input", applyFilters);
el.form.addEventListener("change", applyFilters);
el.form.addEventListener("reset", () => setTimeout(applyFilters));
el.calendarMonth.addEventListener("change", () => setMonth(Number(el.calendarMonth.value)));
el.previousMonth.addEventListener("click", () => { if (state.month > 0) setMonth(state.month - 1); });
el.nextMonth.addEventListener("click", () => { if (state.month < 11) setMonth(state.month + 1); });
window.addEventListener("popstate", (event) => {
  const historyView = event.state?.view || window.location.hash.slice(1) || "home";
  switchView(panels[historyView] ? historyView : "home", false, false);
});

init();
