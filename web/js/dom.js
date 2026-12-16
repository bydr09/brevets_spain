const $ = (selector) => document.querySelector(selector);

export const el = {
  form: $("#filters"),
  search: $("#search"),
  distance: $("#distance"),
  month: $("#month"),
  territory: $("#territory"),
  organizer: $("#organizer"),
  count: $("#result-count"),
  tableBody: $("#event-table-body"),
  tableEmpty: $("#table-empty"),
  clubGrid: $("#club-grid"),
  clubsEmpty: $("#clubs-empty"),
  homeDateList: $("#home-date-list"),
  homeDateEyebrow: $("#home-date-eyebrow"),
  homeClubList: $("#home-club-list"),
  homeEventCount: $("#home-event-count"),
  homeClubCount: $("#home-club-count"),
  workspace: $(".workspace"),
  calendarGrid: $("#calendar-grid"),
  calendarMonth: $("#calendar-month"),
  previousMonth: $("#previous-month"),
  nextMonth: $("#next-month"),
  eventTotal: $("#event-total"),
  clubTotal: $("#club-total"),
  monthTotal: $("#month-total"),
};

export const panels = Object.fromEntries(
  ["home", "table", "calendar", "clubs"].map((view) => [view, $(`#${view}-view`)]),
);
