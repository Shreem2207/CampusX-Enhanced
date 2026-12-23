// These functions calculate the numbers shown on club and event cards.
// They are kept separate so the pages can stay small and easy to read.

import { seatsLeft, seatPercent, seatLevel } from "./seats";

// Find the average of a list of numbers.
export function average(numbers) {
  if (numbers.length === 0) {
    return null;
  }

  let total = 0;
  for (let i = 0; i < numbers.length; i++) {
    total = total + numbers[i];
  }

  return Math.round((total / numbers.length) * 10) / 10;
}

// Show "New" when nobody has rated the event yet.
export function formatRating(rating) {
  if (rating === null || rating === undefined) {
    return "New";
  }
  return rating.toFixed(1);
}

// Add registration and feedback details to one event.
export function withEventStats(event) {
  const registrations = event.registrations || [];
  const feedbacks = event.feedbacks || [];

  const ratings = [];
  for (let i = 0; i < feedbacks.length; i++) {
    ratings.push(feedbacks[i].rating);
  }

  return {
    ...event,
    registrations: registrations,
    feedbacks: feedbacks,
    registeredCount: registrations.length,
    seatsLeft: seatsLeft(event.seats, registrations.length),
    seatPercent: seatPercent(event.seats, registrations.length),
    seatLevel: seatLevel(event.seats, registrations.length),
    rating: average(ratings),
    ratingCount: feedbacks.length,
  };
}

// Add member count, event count and average rating to one club.
export function withClubStats(club, memberships, events, feedbacks) {
  let joinedMembers = 0;
  let eventCount = 0;
  const clubEventIds = [];

  for (let i = 0; i < memberships.length; i++) {
    if (memberships[i].clubId === club.id) {
      joinedMembers++;
    }
  }

  for (let i = 0; i < events.length; i++) {
    if (events[i].clubId === club.id) {
      eventCount++;
      clubEventIds.push(events[i].id);
    }
  }

  const ratings = [];
  for (let i = 0; i < feedbacks.length; i++) {
    if (clubEventIds.includes(feedbacks[i].eventId)) {
      ratings.push(feedbacks[i].rating);
    }
  }

  return {
    ...club,
    totalMembers: (club.baseMembers || 0) + joinedMembers,
    eventCount: eventCount,
    rating: average(ratings),
    ratingCount: ratings.length,
  };
}

// Send only the event fields that are used by our database.
const EVENT_FIELDS = [
  "id", "clubId", "title", "description", "tag", "date", "time",
  "location", "seats", "image", "organizer", "chiefGuest",
];

export function cleanEvent(event) {
  const cleanEventData = {};

  for (let i = 0; i < EVENT_FIELDS.length; i++) {
    const fieldName = EVENT_FIELDS[i];
    if (event[fieldName] !== undefined) {
      cleanEventData[fieldName] = event[fieldName];
    }
  }

  return cleanEventData;
}
