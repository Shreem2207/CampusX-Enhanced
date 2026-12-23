import { memo } from "react";
import { Link } from "react-router-dom";
import SeatMeter from "./SeatMeter";
import { dayAndMonth, formatTime, isUpcoming } from "../utils/dates";
import { formatRating } from "../utils/stats";

// One event in the list. "registered" tells if the logged in student has a ticket.
function EventCard({ event, registered }) {
  const date = dayAndMonth(event.date);
  const upcoming = isUpcoming(event);

  return (
    <article className="event-card">
      <Link to={`/events/${event.id}`} className="event-media">
        <img src={event.image} alt={event.title} loading="lazy" />
        <span className="event-tag">{event.tag}</span>
        <div className="event-date">
          <span className="day">{date.day}</span>
          <span className="month">{date.month}</span>
        </div>
      </Link>

      <div className="event-body">
        <h3>
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>
        <p>{event.description}</p>

        <div className="event-meta">
          <span>
            Hosted by <strong>{event.club ? event.club.name : "CampusX"}</strong>
          </span>
          <span>📍 {event.location}</span>
          <span>🕒 {formatTime(event.time)}</span>
          {event.ratingCount > 0 && (
            <span className="event-rating">
              ★ {formatRating(event.rating)} ({event.ratingCount})
            </span>
          )}
        </div>

        <SeatMeter seats={event.seats} registered={event.registeredCount} />

        <div className="event-actions">
          <Link to={`/events/${event.id}`} className="primary-button link-button">
            {!upcoming ? "View event" : registered ? "View my ticket" : "View details & register"}
          </Link>
          {!upcoming && <span className="status status-past">Completed</span>}
          {registered && upcoming && <span className="status status-approved">Registered</span>}
        </div>
      </div>
    </article>
  );
}

export default memo(EventCard);
