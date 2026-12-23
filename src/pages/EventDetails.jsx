// Page of one event. The url is /events/:eventId (dynamic route)
import { Link, useParams } from "react-router-dom";
import AdminEventPanel from "../components/AdminEventPanel";
import DataState from "../components/DataState";
import FeedbackForm from "../components/FeedbackForm";
import RegisterBox from "../components/RegisterBox";
import ReviewList from "../components/ReviewList";
import SeatMeter from "../components/SeatMeter";
import StarRating from "../components/StarRating";
import TicketCard from "../components/TicketCard";
import { createReminder, deleteReminder, getErrorMessage, getEvent, getReminders } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ROLES } from "../config";
import useFetch from "../hooks/useFetch";
import { daysLeftText, daysUntil, formatDate, formatTime, isUpcoming } from "../utils/dates";
import { formatRating } from "../utils/stats";

function EventDetails() {
  const { eventId } = useParams();
  const { user, openLogin } = useAuth();
  const { showToast } = useToast();

  const { data: event, loading, error, reload } = useFetch(() => getEvent(eventId), [eventId]);

  const isStudent = user && user.role === ROLES.student;
  const isAdmin = user && user.role !== ROLES.student;

  // "Remind me" rows of this student for this event
  const reminderRequest = useFetch(
    () => (isStudent ? getReminders({ username: user.username, eventId }) : Promise.resolve([])),
    [eventId, user ? user.username : ""]
  );
  const reminder = reminderRequest.data && reminderRequest.data[0];

  async function toggleReminder() {
    try {
      if (reminder) {
        await deleteReminder(reminder.id);
        showToast("Reminder removed.");
      } else {
        await createReminder(event.id, user.username);
        showToast("We will remind you before this event.");
      }
      reminderRequest.reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  function renderActions() {
    const upcoming = isUpcoming(event);
    const myRegistration = isStudent ? event.registrations.find((r) => r.username === user.username) : null;
    const myFeedback = isStudent ? event.feedbacks.find((f) => f.username === user.username) : null;

    if (!user) {
      return (
        <div className="register-box">
          <p className="modal-desc-label">{upcoming ? "REGISTER" : "EVENT OVER"}</p>
          <p className="field-note">Log in as a student to {upcoming ? "register for" : "rate"} this event.</p>
          <button className="primary-button" onClick={openLogin}>
            Log in
          </button>
        </div>
      );
    }

    if (isAdmin) return <AdminEventPanel event={event} />;

    // below this line the user is a student
    if (upcoming) {
      if (myRegistration) {
        return (
          <>
            <div className="register-box register-success">
              ✓ You are registered! {event.seatsLeft} seats are left now. Event is {daysLeftText(daysUntil(event.date)).toLowerCase()}.
            </div>
            <TicketCard event={event} registration={myRegistration} />
          </>
        );
      }

      if (event.seatsLeft <= 0) {
        return <div className="register-box register-full">This event is full.</div>;
      }

      return (
        <>
          <RegisterBox event={event} user={user} onRegistered={reload} />
          <button className="nav-login remind-button" onClick={toggleReminder}>
            {reminder ? "🔕 Remove reminder" : "🔔 Remind me before this event"}
          </button>
        </>
      );
    }

    // past event
    if (!myRegistration) {
      return <div className="register-box">This event is over. You did not register for it.</div>;
    }
    if (!myRegistration.attended) {
      return (
        <div className="register-box">
          You were registered, but the club did not mark you as attended. Feedback and certificate are only for students who attended.
        </div>
      );
    }
    if (myFeedback) {
      return (
        <div className="register-box register-success">
          ✓ Thank you for your feedback. You rated this event <StarRating value={myFeedback.rating} />.{" "}
          <Link to="/student/certificates">Collect your certificate →</Link>
        </div>
      );
    }
    return <FeedbackForm event={event} user={user} onSubmitted={reload} />;
  }

  return (
    <div className="container detail-page">
      <Link to="/events" className="back-link">
        ← Back to events
      </Link>

      <DataState loading={loading && !event} error={error} onRetry={reload}>
        {event && (
          <>
            <div className="detail-hero">
              <img src={event.image} alt={event.title} />
              <span className="event-tag">{event.tag}</span>
            </div>

            <div className="detail-body">
              <p className="modal-category">
                {formatDate(event.date)} · {formatTime(event.time)} · 📍 {event.location}
              </p>
              <h1 className="detail-title">{event.title}</h1>

              <p className="detail-host">
                Hosted by{" "}
                {event.club ? <Link to={`/clubs/${event.club.id}`}>{event.club.name}</Link> : "CampusX"}
                {event.ratingCount > 0 && (
                  <span className="event-rating">
                    {" "}· ★ {formatRating(event.rating)} ({event.ratingCount} reviews)
                  </span>
                )}
              </p>

              <p className="modal-desc">{event.description}</p>

              <SeatMeter seats={event.seats} registered={event.registeredCount} />

              {renderActions()}

              <h2 className="detail-subtitle">Student feedback</h2>
              <ReviewList feedbacks={event.feedbacks} />
            </div>
          </>
        )}
      </DataState>
    </div>
  );
}

export default EventDetails;
