// Unit tests: form validation functions
import { describe, it, expect } from "vitest";
import {
  isCollegeEmail,
  validateAnnouncement,
  validateClubForm,
  validateEventForm,
  validateFeedback,
  validateLogin,
  validateRegistration,
  validateSignup,
} from "../utils/validators";

describe("isCollegeEmail", () => {
  it("accepts a chitkara email", () => {
    expect(isCollegeEmail("aarav@chitkara.edu.in")).toBe(true);
    expect(isCollegeEmail("  AARAV@CHITKARA.EDU.IN ")).toBe(true);
  });

  it("rejects other emails", () => {
    expect(isCollegeEmail("aarav@gmail.com")).toBe(false);
    expect(isCollegeEmail("aarav@chitkara.edu.in.fake.com")).toBe(false);
    expect(isCollegeEmail("")).toBe(false);
  });
});

describe("validateLogin", () => {
  it("needs username and password", () => {
    const errors = validateLogin({ username: " ", password: "" });
    expect(errors.username).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it("is valid when both are filled", () => {
    expect(validateLogin({ username: "aarav", password: "x" })).toEqual({});
  });
});

describe("validateSignup", () => {
  const good = { name: "Aarav Mehta", username: "aarav_1", email: "aarav@chitkara.edu.in", password: "secret1" };

  it("accepts good values", () => {
    expect(validateSignup(good)).toEqual({});
  });

  it("rejects a short password and a bad username", () => {
    const errors = validateSignup({ ...good, username: "a b", password: "123" });
    expect(errors.username).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it("rejects a non college email", () => {
    expect(validateSignup({ ...good, email: "a@gmail.com" }).email).toBeDefined();
  });
});

describe("validateRegistration", () => {
  it("checks name and college email", () => {
    expect(validateRegistration({ name: "A", email: "x@y.com" })).toHaveProperty("name");
    expect(validateRegistration({ name: "A", email: "x@y.com" })).toHaveProperty("email");
    expect(validateRegistration({ name: "Aarav", email: "a@chitkara.edu.in" })).toEqual({});
  });
});

describe("validateClubForm", () => {
  const good = {
    name: "Chess Circle",
    description: "A weekly chess club for beginners and tournament players.",
    founderName: "Ishita",
    founderEmail: "ishita@chitkara.edu.in",
    contact: "9876543210",
  };

  it("accepts a phone number or an email as contact", () => {
    expect(validateClubForm(good)).toEqual({});
    expect(validateClubForm({ ...good, contact: "me@gmail.com" })).toEqual({});
  });

  it("rejects short description and wrong phone", () => {
    const errors = validateClubForm({ ...good, description: "too short", contact: "12345" });
    expect(errors.description).toBeDefined();
    expect(errors.contact).toBeDefined();
  });
});

describe("validateEventForm", () => {
  const good = {
    title: "DJ Night",
    tag: "DJ NIGHT",
    description: "A fun night with music and dance.",
    date: "2030-01-10",
    time: "19:00",
    location: "Main Ground",
    seats: "100",
  };

  it("accepts a good event", () => {
    expect(validateEventForm(good, "2026-12-14")).toEqual({});
  });

  it("does not allow a new event in the past", () => {
    expect(validateEventForm({ ...good, date: "2026-01-01" }, "2026-12-14").date).toBeDefined();
  });

  it("allows an old date while editing (event has an id)", () => {
    expect(validateEventForm({ ...good, id: 5, date: "2026-01-01" }, "2026-12-14").date).toBeUndefined();
  });

  it("checks the seats number", () => {
    expect(validateEventForm({ ...good, seats: "0" }, "2026-12-14").seats).toBeDefined();
    expect(validateEventForm({ ...good, seats: "2.5" }, "2026-12-14").seats).toBeDefined();
    expect(validateEventForm({ ...good, seats: "5000" }, "2026-12-14").seats).toBeDefined();
  });
});

describe("validateFeedback and validateAnnouncement", () => {
  it("feedback needs a rating and 10 characters", () => {
    expect(validateFeedback({ rating: 0, comment: "short" })).toHaveProperty("rating");
    expect(validateFeedback({ rating: 0, comment: "short" })).toHaveProperty("comment");
    expect(validateFeedback({ rating: 4, comment: "Really enjoyed it" })).toEqual({});
  });

  it("announcement needs a title and a message", () => {
    expect(validateAnnouncement({ title: "Hi", message: "short" })).toHaveProperty("title");
    expect(validateAnnouncement({ title: "Practice", message: "Practice is on Friday" })).toEqual({});
  });
});
