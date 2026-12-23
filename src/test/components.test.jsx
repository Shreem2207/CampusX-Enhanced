// UI tests: small components
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import DataState from "../components/DataState";
import EventCard from "../components/EventCard";
import SeatMeter from "../components/SeatMeter";
import StarRating from "../components/StarRating";
import { withEventStats } from "../utils/stats";

describe("SeatMeter", () => {
  it("shows registered and seats left", () => {
    render(<SeatMeter seats={100} registered={75} />);
    expect(screen.getByText("75")).toBeInTheDocument();
    expect(screen.getByText("25 seats left")).toBeInTheDocument();
  });

  it("shows event full", () => {
    render(<SeatMeter seats={20} registered={20} />);
    expect(screen.getByText("Event full")).toBeInTheDocument();
  });
});

describe("StarRating", () => {
  it("calls onChange with the clicked star", async () => {
    const onChange = vi.fn();
    render(<StarRating value={2} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("4 star"));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("is only a display when there is no onChange", () => {
    render(<StarRating value={3} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("DataState", () => {
  it("shows loading", () => {
    render(<DataState loading>content</DataState>);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("shows the error and a retry button", async () => {
    const retry = vi.fn();
    render(<DataState error="Cannot reach the server" onRetry={retry}>content</DataState>);
    expect(screen.getByText("Cannot reach the server")).toBeInTheDocument();
    await userEvent.click(screen.getByText("Try again"));
    expect(retry).toHaveBeenCalled();
  });

  it("shows the empty message", () => {
    render(<DataState isEmpty emptyTitle="No events found">content</DataState>);
    expect(screen.getByText("No events found")).toBeInTheDocument();
    expect(screen.queryByText("content")).toBeNull();
  });

  it("shows the content when everything is fine", () => {
    render(<DataState>content</DataState>);
    expect(screen.getByText("content")).toBeInTheDocument();
  });
});

describe("EventCard", () => {
  const event = withEventStats({
    id: 7,
    title: "DJ Night",
    description: "Music and dance",
    tag: "DJ NIGHT",
    date: "2999-01-10",
    time: "19:00",
    location: "Main Ground",
    image: "x.jpg",
    seats: 100,
    club: { id: 1, name: "Custody Club" },
    registrations: new Array(75).fill({ username: "x" }),
    feedbacks: [],
  });

  it("shows seat numbers, club name and a register button", () => {
    render(
      <MemoryRouter>
        <EventCard event={event} registered={false} />
      </MemoryRouter>
    );
    expect(screen.getByText("DJ Night")).toBeInTheDocument();
    expect(screen.getByText("Custody Club")).toBeInTheDocument();
    expect(screen.getByText("25 seats left")).toBeInTheDocument();
    expect(screen.getByText("View details & register")).toBeInTheDocument();
  });

  it("shows ticket link when the student is registered", () => {
    render(
      <MemoryRouter>
        <EventCard event={event} registered />
      </MemoryRouter>
    );
    expect(screen.getByText("View my ticket")).toBeInTheDocument();
  });

  it("shows Completed for a past event", () => {
    render(
      <MemoryRouter>
        <EventCard event={{ ...event, date: "2000-01-01" }} registered={false} />
      </MemoryRouter>
    );
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });
});
