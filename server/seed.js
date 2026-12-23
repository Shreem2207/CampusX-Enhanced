// This file makes our fake database (server/db.json).
// Run it with:  npm run seed
// Dates are made from today's date, so there are always upcoming
// and past events when we run it before the demo.

import { writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import clubSeed from "./seedData/clubs.js";
import eventSeed from "./seedData/events.js";

const folder = path.dirname(fileURLToPath(import.meta.url));

// ---------- small helpers ----------

// returns a date like "2026-12-20" which is n days away from today
function dayFromToday(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// "04:00 PM" -> "16:00"
function to24Hour(text) {
  const [time, part] = text.split(" ");
  let [hour, minute] = time.split(":").map(Number);
  if (part === "PM" && hour !== 12) hour += 12;
  if (part === "AM" && hour === 12) hour = 0;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function isoDaysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
}

// ---------- users ----------

const studentNames = [
  ["Aarav", "Mehta"], ["Simran", "Kaur"], ["Kabir", "Sethi"], ["Meera", "Nair"],
  ["Rohan", "Verma"], ["Ishita", "Gupta"], ["Harleen", "Gill"], ["Vansh", "Malhotra"],
  ["Ananya", "Sharma"], ["Dev", "Bansal"], ["Tanya", "Arora"], ["Yash", "Kapoor"],
  ["Naman", "Joshi"], ["Riya", "Chopra"], ["Arjun", "Bedi"], ["Kritika", "Sood"],
  ["Pranav", "Sinha"], ["Jasleen", "Dhillon"], ["Mohit", "Tiwari"], ["Sneha", "Rawat"],
  ["Karan", "Anand"], ["Diya", "Khanna"], ["Lakshay", "Garg"], ["Navya", "Saini"],
  ["Aditya", "Pillai"], ["Palak", "Jain"], ["Manav", "Grover"], ["Tanvi", "Bhatia"],
  ["Samar", "Walia"], ["Zoya", "Khan"],
];

function makeUser(id, name, username, password, role, clubId) {
  return {
    id,
    name,
    username,
    usernameLower: username.toLowerCase(),
    email: `${username.toLowerCase()}@chitkara.edu.in`,
    password,
    role,
    clubId: clubId || null,
  };
}

// ---------- clubs ----------

const baseMembers = [56, 44, 75, 64, 40, 48, 46, 42, 70, 38, 88, 32, 60, 35];

const clubs = clubSeed.map((club, index) => ({
  id: index + 1,
  name: club.name,
  category: club.category,
  badge: club.badge,
  description: club.description,
  tags: club.tags,
  image: club.image,
  status: "Approved",
  baseMembers: baseMembers[index],
}));

function clubIdByName(name) {
  return clubs.find((club) => club.name === name).id;
}

// 3 club requests that students sent (super admin will review them)
const requestedClubs = [
  {
    name: "Chess Circle",
    category: "Other",
    description: "A weekly chess club for beginners and tournament players. We plan blitz nights and an inter-department chess league.",
    tags: ["chess", "strategy", "games"],
    status: "Pending",
    founder: "Ishita Gupta",
    founderEmail: "ishita@chitkara.edu.in",
    contact: "9876500011",
    ownerUsername: "ishita",
  },
  {
    name: "Startup Cell",
    category: "Tech",
    description: "Students who want to build startups together. Pitch practice, mentor talks and a demo day at the end of the semester.",
    tags: ["startup", "business", "pitching"],
    status: "Under Process",
    founder: "Vansh Malhotra",
    founderEmail: "vansh@chitkara.edu.in",
    contact: "9876500022",
    ownerUsername: "vansh",
  },
  {
    name: "Gaming Guild",
    category: "Other",
    description: "Casual and competitive gaming nights for the campus. Valorant, FIFA and board game tournaments.",
    tags: ["gaming", "esports"],
    status: "Rejected",
    founder: "Tanya Arora",
    founderEmail: "tanya@chitkara.edu.in",
    contact: "9876500033",
    ownerUsername: "tanya",
  },
];

requestedClubs.forEach((request, index) => {
  clubs.push({
    id: clubs.length + 1,
    badge: "CAMPUSX",
    image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=700&q=80",
    baseMembers: 0,
    submittedAt: isoDaysAgo(index + 2),
    ...request,
  });
});

const users = [
  makeUser(1, "CampusX Admin", "admin", "@admin123", "superAdmin"),
  makeUser(2, "Dhwani Club Admin", "dhwani", "dhwani123", "clubAdmin", clubIdByName("Club Dhwani")),
  makeUser(3, "Custody Club Admin", "custody", "custody123", "clubAdmin", clubIdByName("Custody Club — Rhythmic Soul")),
  makeUser(4, "Bhangra Club Admin", "bhangra", "bhangra123", "clubAdmin", clubIdByName("The Bhangra Regiment")),
];
studentNames.forEach(([first, last], index) => {
  users.push(makeUser(users.length + 1, `${first} ${last}`, first, "student123", "student"));
});

const students = users.filter((user) => user.role === "student");
const aarav = students[0]; // our demo student
const otherStudents = students.slice(1);

// ---------- events ----------

const oldEventDays = [3, 5, 8, 12, 16, 20];

const events = eventSeed.map((event, index) => ({
  clubId: clubIdByName(event.host),
  title: event.title,
  description: event.description,
  tag: event.tag,
  date: dayFromToday(oldEventDays[index]),
  time: to24Hour(event.internal.startTime),
  location: event.location,
  seats: event.seats,
  image: event.image,
  organizer: event.internal.organizer,
  chiefGuest: event.internal.chiefGuest,
}));

function clubImage(name) {
  return clubs.find((club) => club.name === name).image.replace("w=700", "w=900");
}

const newEvents = [
  { club: "Custody Club — Rhythmic Soul", title: "DJ Night: Beats of Chitkara", tag: "DJ NIGHT", days: 2, time: "19:00", location: "Main Ground", seats: 60, description: "An open-air DJ night with live mixing, a dance floor and a surprise guest set. Entry only for registered students.", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=900&q=80" },
  { club: "Chitkara Toastmasters Club", title: "Public Speaking Workshop", tag: "WORKSHOP", days: 6, time: "15:00", location: "Seminar Hall 2", seats: 35, description: "Learn how to open a speech, control stage fear and use your voice. Includes a short table-topics round." },
  { club: "Club Dhwani", title: "Open Mic Evening", tag: "OPEN MIC", days: 10, time: "17:30", location: "Amphitheatre", seats: 45, description: "Sing, play or just listen. Guest artists perform in the second half." },
  { club: "Custody Club — Rhythmic Soul", title: "Freshers' Dance Face-off", tag: "DANCE BATTLE", days: -4, time: "16:00", location: "Main Auditorium", seats: 40, description: "First year students battle in solo and crew rounds. Judged by senior dancers." },
  { club: "Club Dhwani", title: "Monsoon Melodies", tag: "JAMMING", days: -6, time: "17:00", location: "Amphitheatre", seats: 30, description: "An evening of rain songs, acoustic covers and open jamming." },
  { club: "Club Tasveer", title: "Photowalk: Golden Hour", tag: "PHOTOWALK", days: -9, time: "17:15", location: "Campus Gate to Lake View", seats: 25, description: "A guided photowalk at sunset. Phone cameras are welcome." },
  { club: "Club Literayllis", title: "Poetry Slam Night", tag: "LITERARY", days: -15, time: "18:00", location: "Seminar Hall 1", seats: 30, description: "Spoken word, shayari and open-floor poetry." },
  { club: "Club Natsamrat", title: "Street Play: Awaaz", tag: "THEATRE", days: -22, time: "12:00", location: "OAT Lawns", seats: 50, description: "A nukkad natak about student life, followed by a talk with the cast." },
  { club: "CodeCrafters — Web Dev Society", title: "Web Dev Bootcamp", tag: "WORKSHOP", days: -30, time: "10:00", location: "Computer Lab 3", seats: 30, description: "A one day hands-on bootcamp: HTML, CSS and a first React app." },
];

newEvents.forEach((item) => {
  events.push({
    clubId: clubIdByName(item.club),
    title: item.title,
    description: item.description,
    tag: item.tag,
    date: dayFromToday(item.days),
    time: item.time,
    location: item.location,
    seats: item.seats,
    image: item.image || clubImage(item.club),
    organizer: "Event Team",
    chiefGuest: "To be announced",
  });
});

events.forEach((event, index) => {
  event.id = index + 1;
});

function eventByTitle(title) {
  return events.find((event) => event.title === title);
}

const today = dayFromToday(0);

// how full each event should be (0 to 1). Same order as the events array.
const fillLevels = [0.7, 1, 0.5, 0.4, 0.9, 0.6, 0.8, 0.5, 0.3, 0.9, 0.8, 0.7, 0.9, 0.8, 0.8];

// ---------- registrations, feedback, certificates ----------

const registrations = [];
const feedbacks = [];
const certificates = [];

const comments = [
  "Really well organised. Loved the energy of the whole event.",
  "Good event but the sound system could have been better.",
  "Great experience, I met so many new people from other branches.",
  "Timing was perfect and the volunteers were very helpful.",
  "Would love to see more events like this every month.",
];

function addRegistration(event, student, attended) {
  const registration = {
    id: registrations.length + 1,
    eventId: event.id,
    username: student.username,
    name: student.name,
    email: student.email,
    ticketId: "CX-" + (4000 + registrations.length * 7).toString(36).toUpperCase(),
    registeredAt: isoDaysAgo(Math.abs(Math.min(0, daysFrom(event.date))) + 5),
    attended,
  };
  registrations.push(registration);
  return registration;
}

function daysFrom(dateText) {
  const diff = new Date(dateText) - new Date(today);
  return Math.round(diff / (24 * 60 * 60 * 1000));
}

function addFeedback(event, student, rating, comment, daysAfter) {
  feedbacks.push({
    id: feedbacks.length + 1,
    eventId: event.id,
    username: student.username,
    name: student.name,
    rating,
    comment,
    createdAt: isoDaysAgo(Math.max(1, -daysFrom(event.date) - daysAfter)),
  });
}

function addCertificate(event, student) {
  certificates.push({
    id: certificates.length + 1,
    eventId: event.id,
    username: student.username,
    name: student.name,
    certificateId: "CERT-" + event.id + "-" + (100 + certificates.length),
    issuedAt: isoDaysAgo(Math.max(1, -daysFrom(event.date) - 1)),
  });
}

// 1) normal students: spread over all events
events.forEach((event, index) => {
  const isPast = event.date < today;
  const wanted = Math.round(event.seats * fillLevels[index]);
  const count = Math.min(otherStudents.length, wanted);

  for (let k = 0; k < count; k++) {
    const student = otherStudents[(index * 7 + k) % otherStudents.length];
    const attended = isPast && k % 5 !== 0;
    addRegistration(event, student, attended);

    if (attended && k % 2 === 0) {
      addFeedback(event, student, 3 + (k % 3), comments[k % comments.length], 1);
    }
    if (attended && k % 3 === 0) {
      addCertificate(event, student);
    }
  }
});

// 2) our demo student (aarav) has a bit of everything
const demoUpcoming = ["Giddha Fest Prelims", "DJ Night: Beats of Chitkara"];
demoUpcoming.forEach((title) => addRegistration(eventByTitle(title), aarav, false));

const faceOff = eventByTitle("Freshers' Dance Face-off");
addRegistration(faceOff, aarav, true);
addFeedback(faceOff, aarav, 5, "Best event of the semester. The judges were amazing!", 1);
addCertificate(faceOff, aarav);

const monsoon = eventByTitle("Monsoon Melodies");
addRegistration(monsoon, aarav, true); // attended, but no feedback and no certificate yet

const photowalk = eventByTitle("Photowalk: Golden Hour");
addRegistration(photowalk, aarav, true);
addFeedback(photowalk, aarav, 4, "Learned a lot about framing. Please do a night photography walk next.", 1);

addRegistration(eventByTitle("Poetry Slam Night"), aarav, false); // missed this one

// ---------- memberships ----------

const memberships = [];
function joinClub(student, clubId, daysAgo) {
  const alreadyJoined = memberships.some(
    (item) => item.username === student.username && item.clubId === clubId
  );
  if (alreadyJoined) return;
  memberships.push({
    id: memberships.length + 1,
    clubId,
    username: student.username,
    joinedAt: isoDaysAgo(daysAgo),
  });
}

joinClub(aarav, clubIdByName("Club Dhwani"), 40);
joinClub(aarav, clubIdByName("Custody Club — Rhythmic Soul"), 35);
joinClub(aarav, clubIdByName("Club Tasveer"), 20);

otherStudents.forEach((student, index) => {
  joinClub(student, ((index * 3) % 14) + 1, 30 + index);
  joinClub(student, ((index * 5 + 2) % 14) + 1, 10 + index);
});

// ---------- announcements and reminders ----------

const announcements = [
  { clubId: clubIdByName("Club Dhwani"), title: "Practice session moved", message: "This week's practice is on Thursday 5 PM in the Music Room. Please bring your own instruments.", author: "dhwani", ago: 1 },
  { clubId: clubIdByName("Club Dhwani"), title: "Open Mic sign-ups are open", message: "Sign up for the Open Mic Evening now. Only 3 slots are left for solo performers.", author: "dhwani", ago: 3 },
  { clubId: clubIdByName("Custody Club — Rhythmic Soul"), title: "DJ Night entry rules", message: "Carry your college ID card and your CampusX ticket QR. Entry closes at 7:30 PM sharp.", author: "custody", ago: 1 },
  { clubId: clubIdByName("The Bhangra Regiment"), title: "Dhol practice", message: "Dhol practice every Tuesday and Friday at the sports ground.", author: "bhangra", ago: 5 },
  { clubId: clubIdByName("Club Tasveer"), title: "Photo exhibition coming soon", message: "Send your best 3 photos to the club head before the end of this week.", author: "tasveer", ago: 4 },
].map((item, index) => ({
  id: index + 1,
  clubId: item.clubId,
  title: item.title,
  message: item.message,
  author: item.author,
  createdAt: isoDaysAgo(item.ago),
}));

const reminders = [
  { id: 1, eventId: eventByTitle("Public Speaking Workshop").id, username: aarav.username },
];

// ---------- write the file ----------

const db = { users, clubs, events, registrations, memberships, feedbacks, certificates, announcements, reminders };

writeFileSync(path.join(folder, "db.json"), JSON.stringify(db, null, 2));

console.log("db.json created:");
Object.keys(db).forEach((key) => console.log(`  ${key}: ${db[key].length}`));
