// This file collects the data needed by each dashboard.
// Each function gets information from the API and prepares it for the page.

import { get } from "./client";
import { getEvents, getClubsWithStats } from "./index";
import { withClubStats } from "../utils/stats";
import { sortByDate } from "../utils/filters";
import { todayText } from "../utils/dates";
import { buildReminders } from "../utils/reminders";

// Sort newest items first.
function newestFirst(list, field = "createdAt") {
  const sortedList = [...list];
  sortedList.sort(function (a, b) {
    return b[field].localeCompare(a[field]);
  });
  return sortedList;
}

// Get all the information shown on the student dashboard.
export async function getStudentData(username) {
  // Promise.all starts these API requests together.
  const results = await Promise.all([
    get("/registrations", { username: username }),
    get("/memberships", { username: username }),
    get("/reminders", { username: username }),
    get("/certificates", { username: username }),
    get("/feedbacks", { username: username }),
    getEvents(),
    getClubsWithStats({ status: "Approved" }),
    get("/announcements"),
  ]);

  // Give each result a clear variable name.
  const registrations = results[0];
  const memberships = results[1];
  const reminders = results[2];
  const certificates = results[3];
  const feedbacks = results[4];
  const events = results[5];
  const clubs = results[6];
  const announcements = results[7];

  // Make a simple event lookup using each event's ID.
  const eventById = {};
  for (let i = 0; i < events.length; i++) {
    eventById[events[i].id] = events[i];
  }

  // Add the full event information to each of the student's registrations.
  const myRegistrations = [];
  for (let i = 0; i < registrations.length; i++) {
    const registration = registrations[i];
    const matchingEvent = eventById[registration.eventId];

    if (matchingEvent) {
      myRegistrations.push({
        ...registration,
        event: matchingEvent,
      });
    }
  }

  // Find the clubs that this student has joined.
  const myClubs = [];
  for (let i = 0; i < memberships.length; i++) {
    const membership = memberships[i];

    for (let j = 0; j < clubs.length; j++) {
      if (clubs[j].id === membership.clubId) {
        myClubs.push({
          ...clubs[j],
          membershipId: membership.id,
          joinedAt: membership.joinedAt,
        });
        break;
      }
    }
  }

  // Collect announcements from the clubs this student joined.
  const myAnnouncements = [];
  for (let i = 0; i < announcements.length; i++) {
    const announcement = announcements[i];
    let clubName = "";

    for (let j = 0; j < myClubs.length; j++) {
      if (myClubs[j].id === announcement.clubId) {
        clubName = myClubs[j].name;
        break;
      }
    }

    if (clubName) {
      myAnnouncements.push({
        ...announcement,
        clubName: clubName,
      });
    }
  }

  return {
    registrations: myRegistrations,
    clubs: myClubs,
    certificates: certificates,
    feedbacks: feedbacks,
    announcements: newestFirst(myAnnouncements),
    reminders: buildReminders(registrations, reminders, events, todayText()),
  };
}

// Get only the reminders shown in the navbar bell.
export async function getReminderList(username) {
  const registrations = await get("/registrations", { username: username });
  const reminders = await get("/reminders", { username: username });
  const events = await getEvents();

  return buildReminders(registrations, reminders, events, todayText());
}

// Get all information for one club's public details page.
export async function getClubDetails(clubId, username) {
  const club = await get("/clubs/" + clubId);
  const memberships = await get("/memberships", { clubId: clubId });
  const events = await getEvents();
  const feedbacks = await get("/feedbacks");
  const announcements = await get("/announcements", { clubId: clubId });

  let membershipId = null;
  for (let i = 0; i < memberships.length; i++) {
    if (memberships[i].username === username) {
      membershipId = memberships[i].id;
      break;
    }
  }

  const clubEvents = [];
  for (let i = 0; i < events.length; i++) {
    if (events[i].clubId === club.id) {
      clubEvents.push(events[i]);
    }
  }

  return {
    club: withClubStats(club, memberships, events, feedbacks),
    events: sortByDate(clubEvents),
    announcements: newestFirst(announcements),
    membershipId: membershipId,
  };
}

// Get all information for the club admin dashboard.
export async function getClubAdminData(clubId) {
  const club = await get("/clubs/" + clubId);
  const events = await getEvents();
  const announcements = await get("/announcements", { clubId: clubId });
  const memberships = await get("/memberships", { clubId: clubId });

  const clubEvents = [];
  for (let i = 0; i < events.length; i++) {
    if (events[i].clubId === clubId) {
      clubEvents.push(events[i]);
    }
  }

  return {
    club: {
      ...club,
      totalMembers: (club.baseMembers || 0) + memberships.length,
    },
    events: sortByDate(clubEvents),
    announcements: newestFirst(announcements),
  };
}

// Get all data used by the super admin analytics page.
export async function getAnalyticsData() {
  const users = await get("/users");
  const clubs = await get("/clubs");
  const events = await getEvents();
  const certificates = await get("/certificates");
  const memberships = await get("/memberships");

  return {
    users: users,
    clubs: clubs,
    events: events,
    certificates: certificates,
    memberships: memberships,
  };
}
