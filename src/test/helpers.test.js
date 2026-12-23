// Unit tests: seats, dates, stats, reminders, filters
import { describe, it, expect } from "vitest";
import { seatLevel, seatPercent, seatsLeft } from "../utils/seats";
import { dayAndMonth, daysLeftText, daysUntil, formatDate, formatTime, isUpcoming, todayText } from "../utils/dates";
import { average, cleanEvent, formatRating, withClubStats, withEventStats } from "../utils/stats";
import { buildReminders } from "../utils/reminders";
import { filterClubs, filterEventsByTime, sortByDate } from "../utils/filters";

describe("seats", () => {
  it("100 seats and 75 registered means 25 left", () => {
    expect(seatsLeft(100, 75)).toBe(25);
    expect(seatPercent(100, 75)).toBe(75);
  });

  it("never goes below zero", () => {
    expect(seatsLeft(10, 12)).toBe(0);
    expect(seatPercent(10, 12)).toBe(100);
  });

  it("gives the seat level", () => {
    expect(seatLevel(100, 50)).toBe("ok");
    expect(seatLevel(40, 37)).toBe("low");
    expect(seatLevel(40, 40)).toBe("full");
  });
});

describe("dates", () => {
  it("makes today text", () => {
    expect(todayText(new Date(2026, 11, 5))).toBe("2026-12-05");
  });

  it("counts days between dates", () => {
    expect(daysUntil("2026-12-20", "2026-12-14")).toBe(6);
    expect(daysUntil("2026-12-14", "2026-12-14")).toBe(0);
    expect(daysUntil("2026-12-10", "2026-12-14")).toBe(-4);
  });

  it("writes days left in words", () => {
    expect(daysLeftText(0)).toBe("Today");
    expect(daysLeftText(1)).toBe("Tomorrow");
    expect(daysLeftText(5)).toBe("In 5 days");
  });

  it("formats date and time", () => {
    expect(formatDate("2026-12-20")).toBe("20 Dec 2026");
    expect(dayAndMonth("2026-08-05")).toEqual({ day: "05", month: "AUG" });
    expect(formatTime("16:30")).toBe("4:30 PM");
    expect(formatTime("00:05")).toBe("12:05 AM");
  });

  it("knows if an event is upcoming", () => {
    expect(isUpcoming({ date: "2026-12-14" }, "2026-12-14")).toBe(true);
    expect(isUpcoming({ date: "2026-12-13" }, "2026-12-14")).toBe(false);
  });
});

describe("stats", () => {
  it("calculates average", () => {
    expect(average([5, 4, 3])).toBe(4);
    expect(average([])).toBeNull();
    expect(formatRating(null)).toBe("New");
    expect(formatRating(4.25)).toBe("4.3");
  });

  it("adds seats and rating to an event", () => {
    const event = withEventStats({
      id: 1,
      seats: 100,
      registrations: new Array(75).fill({}),
      feedbacks: [{ rating: 5 }, { rating: 3 }],
    });
    expect(event.registeredCount).toBe(75);
    expect(event.seatsLeft).toBe(25);
    expect(event.rating).toBe(4);
    expect(event.ratingCount).toBe(2);
  });

  it("adds total members and rating to a club", () => {
    const club = { id: 2, baseMembers: 50 };
    const memberships = [{ clubId: 2 }, { clubId: 2 }, { clubId: 9 }];
    const events = [{ id: 10, clubId: 2 }, { id: 11, clubId: 9 }];
    const feedbacks = [{ eventId: 10, rating: 4 }, { eventId: 11, rating: 1 }];
    const result = withClubStats(club, memberships, events, feedbacks);
    expect(result.totalMembers).toBe(52);
    expect(result.rating).toBe(4);
    expect(result.eventCount).toBe(1);
  });

  it("cleanEvent removes the extra fields before sending to the server", () => {
    const clean = cleanEvent({ id: 1, title: "A", registrations: [1], club: {}, seatsLeft: 3 });
    expect(clean).toEqual({ id: 1, title: "A" });
  });
});

describe("reminders", () => {
  const events = [
    { id: 1, date: "2026-12-15" },
    { id: 2, date: "2026-12-30" },
    { id: 3, date: "2026-12-10" },
    { id: 4, date: "2026-12-18" },
  ];

  it("gives registered and reminder events of the next 7 days, sorted", () => {
    const list = buildReminders([{ eventId: 4 }, { eventId: 1 }], [{ eventId: 2 }], events, "2026-12-14");
    expect(list.map((item) => item.event.id)).toEqual([1, 4]);
    expect(list[0].daysLeft).toBe(1);
  });

  it("ignores past events", () => {
    expect(buildReminders([{ eventId: 3 }], [], events, "2026-12-14")).toEqual([]);
  });
});

describe("filters", () => {
  const clubs = [
    { name: "Club Dhwani", category: "MUSIC", tags: ["singing", "music"] },
    { name: "Bhangra Regiment", category: "DANCE", tags: ["bhangra"] },
  ];

  it("finds clubs by hobby tag", () => {
    expect(filterClubs(clubs, "singing")).toHaveLength(1);
    expect(filterClubs(clubs, "BHANGRA")[0].name).toBe("Bhangra Regiment");
    expect(filterClubs(clubs, "")).toHaveLength(2);
  });

  it("filters events by time and sorts them", () => {
    const events = [
      { id: 1, date: "2026-12-20", time: "10:00" },
      { id: 2, date: "2026-12-10", time: "10:00" },
      { id: 3, date: "2026-12-16", time: "09:00" },
    ];
    expect(filterEventsByTime(events, "upcoming", "2026-12-14").map((e) => e.id)).toEqual([1, 3]);
    expect(filterEventsByTime(events, "past", "2026-12-14").map((e) => e.id)).toEqual([2]);
    expect(sortByDate(events).map((e) => e.id)).toEqual([2, 3, 1]);
    expect(sortByDate(events, true).map((e) => e.id)).toEqual([1, 3, 2]);
  });
});
