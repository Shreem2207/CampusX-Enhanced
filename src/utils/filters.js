// Search, filter and sort functions used by club and event pages.
import { isUpcoming } from "./dates";

// Search clubs by name, category or tag.
export function filterClubs(clubs, text) {
  const searchText = text.trim().toLowerCase();

  if (searchText === "") {
    return clubs;
  }

  const matchingClubs = [];

  for (let i = 0; i < clubs.length; i++) {
    const club = clubs[i];
    let matches = club.name.toLowerCase().includes(searchText);

    if (club.category.toLowerCase().includes(searchText)) {
      matches = true;
    }

    for (let j = 0; j < club.tags.length; j++) {
      if (club.tags[j].toLowerCase().includes(searchText)) {
        matches = true;
      }
    }

    if (matches) {
      matchingClubs.push(club);
    }
  }

  return matchingClubs;
}

// Show upcoming events, past events or all events.
export function filterEventsByTime(events, when, today) {
  if (when === "all") {
    return events;
  }

  const matchingEvents = [];

  for (let i = 0; i < events.length; i++) {
    const eventIsUpcoming = isUpcoming(events[i], today);

    if (when === "past" && !eventIsUpcoming) {
      matchingEvents.push(events[i]);
    } else if (when === "upcoming" && eventIsUpcoming) {
      matchingEvents.push(events[i]);
    }
  }

  return matchingEvents;
}

// Sort events by date and time. newestFirst=true reverses the order.
export function sortByDate(events, newestFirst = false) {
  const sortedEvents = [...events];

  sortedEvents.sort(function (firstEvent, secondEvent) {
    const firstDate = firstEvent.date + firstEvent.time;
    const secondDate = secondEvent.date + secondEvent.time;
    return firstDate.localeCompare(secondDate);
  });

  if (newestFirst) {
    sortedEvents.reverse();
  }

  return sortedEvents;
}
