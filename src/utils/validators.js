// All form validation lives here.
// Every function gets the form values and returns an object of errors.
// Empty object = the form is valid.
import { ALLOWED_DOMAIN } from "../config";

export function isCollegeEmail(email) {
  return /^[^\s@]+@chitkara\.edu\.in$/i.test(email.trim());
}

function isPhone(text) {
  return /^[6-9]\d{9}$/.test(text.trim());
}

function isEmail(text) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
}

export function validateLogin({ username, password }) {
  const errors = {};
  if (!username.trim()) errors.username = "Please enter your username.";
  if (!password) errors.password = "Please enter your password.";
  return errors;
}

export function validateSignup({ name, username, email, password }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!/^[a-zA-Z0-9_.]{3,20}$/.test(username.trim())) {
    errors.username = "3 to 20 characters. Only letters, numbers, _ and . are allowed.";
  }
  if (!isCollegeEmail(email)) errors.email = `Use your college email (${ALLOWED_DOMAIN}).`;
  if (password.length < 6) errors.password = "Password must have at least 6 characters.";
  return errors;
}

export function validateRegistration({ name, email }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your name.";
  if (!isCollegeEmail(email)) errors.email = `Please use your ${ALLOWED_DOMAIN} email.`;
  return errors;
}

export function validateClubForm(values) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < 3 || name.length > 40) errors.name = "Club name must be 3 to 40 characters.";
  if (values.description.trim().length < 30) errors.description = "Please write at least 30 characters about the club.";
  if (values.founderName.trim().length < 2) errors.founderName = "Please enter the founder name.";
  if (!isCollegeEmail(values.founderEmail)) errors.founderEmail = `Founder email must end with ${ALLOWED_DOMAIN}`;
  if (!isPhone(values.contact) && !isEmail(values.contact)) {
    errors.contact = "Enter a 10 digit phone number or an email.";
  }
  return errors;
}

export function validateEventForm(values, today) {
  const errors = {};
  if (values.title.trim().length < 3) errors.title = "Title must have at least 3 characters.";
  if (values.description.trim().length < 20) errors.description = "Please write at least 20 characters.";
  if (!values.date) {
    errors.date = "Please choose a date.";
  } else if (!values.id && values.date < today) {
    errors.date = "A new event cannot be in the past.";
  }
  if (!values.time) errors.time = "Please choose the start time.";
  if (values.location.trim().length < 2) errors.location = "Please enter the location.";
  const seats = Number(values.seats);
  if (!Number.isInteger(seats) || seats < 1 || seats > 1000) {
    errors.seats = "Seats must be a whole number between 1 and 1000.";
  }
  if (values.tag.trim().length < 2) errors.tag = "Add a short tag like DJ NIGHT.";
  return errors;
}

export function validateFeedback({ rating, comment }) {
  const errors = {};
  if (!rating || rating < 1) errors.rating = "Please choose a star rating.";
  if (comment.trim().length < 10) errors.comment = "Write at least 10 characters of feedback.";
  return errors;
}

export function validateAnnouncement({ title, message }) {
  const errors = {};
  if (title.trim().length < 3) errors.title = "Title must have at least 3 characters.";
  if (message.trim().length < 10) errors.message = "Message must have at least 10 characters.";
  return errors;
}
