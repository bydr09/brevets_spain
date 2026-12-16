import { TIME_ZONE } from "./config.js";

export const DATE_FORMAT = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
export const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "UTC" });
export const WEEKDAY_FORMAT = new Intl.DateTimeFormat("es-ES", { weekday: "long", timeZone: "UTC" });
const ISO_DATE_FORMAT = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: TIME_ZONE });

export function normalized(value) {
  return String(value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), "es"));
}

export function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function makeText(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

export function addOption(select, value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  select.append(option);
}

export function distanceClass(distance) {
  if (distance >= 1000) return "d1000";
  if (distance >= 600) return "d600";
  if (distance >= 400) return "d400";
  if (distance >= 300) return "d300";
  return "d200";
}

export function formatDistance(distance) {
  return `${Number(distance).toLocaleString("es-ES")} km`;
}

export function eventDate(event) {
  return new Date(`${event.date}T00:00:00Z`);
}

export function safeExternalUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

// Today's date (YYYY-MM-DD) in Spain. `?hoy=YYYY-MM-DD` overrides it to preview
// how the page looks at another point of the season.
export function todayIso() {
  const override = new URLSearchParams(window.location.search).get("hoy");
  if (override && /^\d{4}-\d{2}-\d{2}$/.test(override) && !Number.isNaN(Date.parse(override))) return override;
  return ISO_DATE_FORMAT.format(new Date());
}
