// small functions to work with dates.
// Dates in our database are saved like "2026-12-20" (year-month-day).

// today's date in the same format
export function todayText(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function splitDate(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  return { year, month, day };
}

// is the event today or in the future?
export function isUpcoming(event, today = todayText()) {
  return event.date >= today;
}

// how many days are left from today. 0 = today, -1 = yesterday
export function daysUntil(dateText, today = todayText()) {
  const a = splitDate(dateText);
  const b = splitDate(today);
  const first = Date.UTC(a.year, a.month - 1, a.day);
  const second = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((first - second) / (24 * 60 * 60 * 1000));
}

export function daysLeftText(days) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 0) return `${Math.abs(days)} days ago`;
  return `In ${days} days`;
}

// "2026-12-20" -> "20 Dec 2026"
export function formatDate(dateText) {
  const { year, month, day } = splitDate(dateText);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

// "2026-12-20" -> { day: "20", month: "DEC" }
export function dayAndMonth(dateText) {
  const { month, day } = splitDate(dateText);
  return { day: String(day).padStart(2, "0"), month: MONTHS[month - 1].toUpperCase() };
}

// "16:30" -> "4:30 PM"
export function formatTime(time) {
  if (!time) return "";
  const [hourText, minute] = time.split(":");
  const hour = Number(hourText);
  const part = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${part}`;
}

// "2026-12-13T10:30:00.000Z" -> "13 Dec 2026, 4:00 PM"
export function formatDateTime(isoText) {
  if (!isoText) return "";
  const date = new Date(isoText);
  return `${formatDate(todayText(date))}, ${formatTime(`${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`)}`;
}
