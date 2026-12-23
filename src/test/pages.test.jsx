// Integration tests: pages and forms that talk to the (mocked) api
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

vi.mock("../api", () => ({
  getEvents: vi.fn(),
  getEvent: vi.fn(),
  createRegistration: vi.fn(),
  createFeedback: vi.fn(),
  getUser: vi.fn(),
  findUserByUsername: vi.fn(),
  createUser: vi.fn(),
  getErrorMessage: (error) => error.message,
}));

import { createFeedback, createRegistration, getEvent, getEvents } from "../api";
import FeedbackForm from "../components/FeedbackForm";
import RegisterBox from "../components/RegisterBox";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import Events from "../pages/Events";
import { withEventStats } from "../utils/stats";

const student = { id: 5, name: "Aarav Mehta", username: "Aarav", email: "aarav@chitkara.edu.in", role: "student" };

function makeEvent(overrides = {}) {
  return withEventStats({
    id: 3,
    title: "Bhangra Battle",
    description: "d",
    tag: "DANCE",
    date: "2999-01-01",
    time: "10:00",
    location: "Hall",
    image: "x.jpg",
    seats: 30,
    club: { id: 1, name: "Bhangra" },
    registrations: [],
    feedbacks: [],
    ...overrides,
  });
}

function wrap(ui) {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Events page", () => {
  it("shows the events from the api", async () => {
    getEvents.mockResolvedValue([makeEvent({ title: "Bhangra Battle" })]);
    wrap(<Events />);
    expect(await screen.findByText("Bhangra Battle")).toBeInTheDocument();
    expect(screen.getByText("30 seats left")).toBeInTheDocument();
  });

  it("shows the empty state", async () => {
    getEvents.mockResolvedValue([]);
    wrap(<Events />);
    expect(await screen.findByText("No events found")).toBeInTheDocument();
  });

  it("shows the error state and can try again", async () => {
    getEvents.mockRejectedValueOnce({ code: "ERR_NETWORK", message: "Network Error" });
    getEvents.mockResolvedValue([makeEvent()]);
    wrap(<Events />);

    expect(await screen.findByText(/Cannot reach the server/)).toBeInTheDocument();
    await userEvent.click(screen.getByText("Try again"));
    expect(await screen.findByText("Bhangra Battle")).toBeInTheDocument();
  });

  it("debounce: the api is called once after the user stops typing", async () => {
    getEvents.mockResolvedValue([]);
    wrap(<Events />);
    await waitFor(() => expect(getEvents).toHaveBeenCalledTimes(1)); // first load

    const box = screen.getByLabelText("Search events");
    fireEvent.change(box, { target: { value: "d" } });
    fireEvent.change(box, { target: { value: "dj" } });
    expect(getEvents).toHaveBeenCalledTimes(1); // nothing yet

    await waitFor(() => expect(getEvents).toHaveBeenCalledTimes(2), { timeout: 2000 });
    expect(getEvents).toHaveBeenLastCalledWith("dj");
  });
});

describe("RegisterBox", () => {
  function setup(onRegistered = vi.fn()) {
    wrap(<RegisterBox event={makeEvent()} user={student} onRegistered={onRegistered} />);
    return onRegistered;
  }

  it("shows a validation error for a non college email", async () => {
    setup();
    const email = screen.getByPlaceholderText("yourname@chitkara.edu.in");
    await userEvent.clear(email);
    await userEvent.type(email, "aarav@gmail.com");
    await userEvent.click(screen.getByText(/Confirm registration/));

    expect(screen.getByText(/Please use your @chitkara.edu.in email/)).toBeInTheDocument();
    expect(createRegistration).not.toHaveBeenCalled();
  });

  it("does not register when the last seat was taken meanwhile", async () => {
    getEvent.mockResolvedValue(makeEvent({ seats: 1, registrations: [{ username: "other", email: "o@chitkara.edu.in" }] }));
    const onRegistered = setup();
    await userEvent.click(screen.getByText(/Confirm registration/));

    expect(await screen.findByText("Sorry, all seats are taken.")).toBeInTheDocument();
    expect(createRegistration).not.toHaveBeenCalled();
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it("does not register the same student twice", async () => {
    getEvent.mockResolvedValue(makeEvent({ registrations: [{ username: "Aarav", email: "aarav@chitkara.edu.in" }] }));
    setup();
    await userEvent.click(screen.getByText(/Confirm registration/));
    expect(await screen.findByText(/already registered/)).toBeInTheDocument();
  });

  it("creates the registration with a ticket id", async () => {
    getEvent.mockResolvedValue(makeEvent());
    createRegistration.mockImplementation((data) => Promise.resolve({ id: 1, ...data }));
    const onRegistered = setup();
    await userEvent.click(screen.getByText(/Confirm registration/));

    await waitFor(() => expect(onRegistered).toHaveBeenCalled());
    const sent = createRegistration.mock.calls[0][0];
    expect(sent.eventId).toBe(3);
    expect(sent.username).toBe("Aarav");
    expect(sent.ticketId).toMatch(/^CX-/);
    expect(sent.attended).toBe(false);
  });
});

describe("FeedbackForm", () => {
  it("needs a rating and a written feedback", async () => {
    wrap(<FeedbackForm event={makeEvent()} user={student} onSubmitted={vi.fn()} />);
    await userEvent.click(screen.getByText("Submit feedback"));

    expect(screen.getByText("Please choose a star rating.")).toBeInTheDocument();
    expect(screen.getByText(/at least 10 characters/)).toBeInTheDocument();
    expect(createFeedback).not.toHaveBeenCalled();
  });

  it("submits the rating and comment", async () => {
    createFeedback.mockResolvedValue({ id: 1 });
    const onSubmitted = vi.fn();
    wrap(<FeedbackForm event={makeEvent()} user={student} onSubmitted={onSubmitted} />);

    await userEvent.click(screen.getByLabelText("5 star"));
    await userEvent.type(screen.getByPlaceholderText(/What did you like/), "Loved the music and the crowd");
    await userEvent.click(screen.getByText("Submit feedback"));

    await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
    expect(createFeedback).toHaveBeenCalledWith(
      expect.objectContaining({ eventId: 3, rating: 5, comment: "Loved the music and the crowd" })
    );
  });
});
