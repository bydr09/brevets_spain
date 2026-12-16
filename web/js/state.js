import { todayIso } from "./utils.js";

export const state = {
  events: [],
  filtered: [],
  clubs: [],
  filteredClubs: [],
  view: "home",
  month: 0,
  today: todayIso(),
};
