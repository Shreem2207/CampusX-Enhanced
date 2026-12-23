// All the REST calls of the project.
// GET = read, POST = create, PUT = update, DELETE = remove
import { get, post, put, remove } from "./client";
import { withEventStats, withClubStats, cleanEvent } from "../utils/stats";

export { getErrorMessage } from "./client";

/* ---------- users ---------- */

// username is not case sensitive, so we search with the lowercase copy
export async function findUserByUsername(username) {
  const list = await get("/users", { usernameLower: username.trim().toLowerCase() });
  return list[0] || null;
}
export const getUser = (id) => get(`/users/${id}`);
export const getUsers = (search = "") => get("/users", search ? { q: search } : {});
export const createUser = (user) => post("/users", user);
export const updateUser = (user) => put(`/users/${user.id}`, user);
export const deleteUser = (id) => remove(`/users/${id}`);

/* ---------- clubs ---------- */

export const getClub = (id) => get(`/clubs/${id}`);
export const getAllClubs = (params = {}) => get("/clubs", params);
export const createClub = (club) => post("/clubs", club);
export const updateClub = (club) => put(`/clubs/${club.id}`, club);

// clubs together with total members and rating
export async function getClubsWithStats(params = {}) {
  const [clubs, memberships, events, feedbacks] = await Promise.all([
    get("/clubs", params),
    get("/memberships"),
    get("/events"),
    get("/feedbacks"),
  ]);
  return clubs.map((club) => withClubStats(club, memberships, events, feedbacks));
}

/* ---------- events ---------- */

// _expand gives us the club of the event, _embed gives registrations and feedbacks
const EVENT_EXTRAS = "_expand=club&_embed=registrations&_embed=feedbacks";

export async function getEvents(search = "") {
  const list = await get(`/events?${EVENT_EXTRAS}`, search ? { q: search } : {});
  return list.map(withEventStats);
}

export async function getEvent(id) {
  const event = await get(`/events/${id}?${EVENT_EXTRAS}`);
  return withEventStats(event);
}

export const createEvent = (event) => post("/events", cleanEvent(event));
export const updateEvent = (event) => put(`/events/${event.id}`, cleanEvent(event));
export const deleteEvent = (id) =>
  remove(`/events/${id}?_dependent=registrations&_dependent=feedbacks`);

/* ---------- registrations ---------- */

export const getRegistrations = (params) => get("/registrations", params);
export const createRegistration = (registration) => post("/registrations", registration);
export const updateRegistration = (registration) =>
  put(`/registrations/${registration.id}`, registration);
export const deleteRegistration = (id) => remove(`/registrations/${id}`);

/* ---------- memberships (joining clubs) ---------- */

export const joinClub = (clubId, username) =>
  post("/memberships", { clubId, username, joinedAt: new Date().toISOString() });
export const leaveClub = (membershipId) => remove(`/memberships/${membershipId}`);

/* ---------- feedback, certificates, announcements, reminders ---------- */

export const getFeedbacks = (params = {}) => get("/feedbacks", { ...params, _expand: "event" });
export const createFeedback = (feedback) => post("/feedbacks", feedback);

export const getCertificates = (params) => get("/certificates", params);
export const createCertificate = (certificate) => post("/certificates", certificate);

export const getAnnouncements = (params) => get("/announcements", params);
export const createAnnouncement = (announcement) => post("/announcements", announcement);
export const deleteAnnouncement = (id) => remove(`/announcements/${id}`);

export const getReminders = (params) => get("/reminders", params);
export const createReminder = (eventId, username) => post("/reminders", { eventId, username });
export const deleteReminder = (id) => remove(`/reminders/${id}`);
