// Tests for the api functions (the REST calls are mocked)
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../api/client", () => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  remove: vi.fn(),
  getErrorMessage: vi.fn(),
}));

import { get, post, put, remove } from "../api/client";
import { createEvent, deleteEvent, findUserByUsername, getClubsWithStats, getEvents, updateEvent } from "../api";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("api: users", () => {
  it("looks for the username in lowercase (login is not case sensitive)", async () => {
    get.mockResolvedValue([{ id: 5, username: "Aarav" }]);
    const user = await findUserByUsername("  AARAV ");

    expect(get).toHaveBeenCalledWith("/users", { usernameLower: "aarav" });
    expect(user.id).toBe(5);
  });

  it("returns null when nobody has that username", async () => {
    get.mockResolvedValue([]);
    expect(await findUserByUsername("nobody")).toBeNull();
  });
});

describe("api: events", () => {
  it("GET events and adds the seats left", async () => {
    get.mockResolvedValue([
      { id: 1, seats: 100, registrations: new Array(75).fill({}), feedbacks: [] },
    ]);
    const events = await getEvents();

    expect(events[0].registeredCount).toBe(75);
    expect(events[0].seatsLeft).toBe(25);
  });

  it("sends the search text as q", async () => {
    get.mockResolvedValue([]);
    await getEvents("dj");
    expect(get.mock.calls[0][1]).toEqual({ q: "dj" });
  });

  it("POST creates an event without extra fields", async () => {
    post.mockResolvedValue({ id: 9 });
    await createEvent({ title: "New", registrations: [1, 2], club: { id: 1 } });
    expect(post).toHaveBeenCalledWith("/events", { title: "New" });
  });

  it("PUT updates and DELETE removes", async () => {
    put.mockResolvedValue({});
    remove.mockResolvedValue({});
    await updateEvent({ id: 3, title: "Changed", seatsLeft: 4 });
    await deleteEvent(3);

    expect(put).toHaveBeenCalledWith("/events/3", { id: 3, title: "Changed" });
    expect(remove.mock.calls[0][0]).toContain("/events/3");
  });
});

describe("api: clubs", () => {
  it("joins 4 requests and counts total members", async () => {
    get.mockImplementation((url) => {
      if (url === "/clubs") return Promise.resolve([{ id: 1, baseMembers: 40 }]);
      if (url === "/memberships") return Promise.resolve([{ clubId: 1 }, { clubId: 1 }]);
      return Promise.resolve([]);
    });
    const clubs = await getClubsWithStats();

    expect(get).toHaveBeenCalledTimes(4);
    expect(clubs[0].totalMembers).toBe(42);
  });
});
