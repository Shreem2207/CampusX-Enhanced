// Finds the events a student should be reminded about.
// A student gets a reminder if he registered for the event
// or pressed the "Remind me" button, and the event is coming soon.
import { daysUntil, isUpcoming } from "./dates";

export function buildReminders(registrations, reminders, events, today, withinDays = 7) {
  const registeredIds = registrations.map((r) => r.eventId);
  const remindIds = reminders.map((r) => r.eventId);

  return events
    .filter((event) => registeredIds.includes(event.id) || remindIds.includes(event.id))
    .filter((event) => isUpcoming(event, today))
    .map((event) => ({
      event,
      daysLeft: daysUntil(event.date, today),
      registered: registeredIds.includes(event.id),
    }))
    .filter((item) => item.daysLeft <= withinDays)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}
