// Admins can read the feedback students gave.
// scope="club"  -> club admin sees only feedback of his own club
// scope="all"   -> super admin sees everything
import { useMemo, useState } from "react";
import BarList from "../../components/BarList";
import DataState from "../../components/DataState";
import StarRating from "../../components/StarRating";
import { getAllClubs, getFeedbacks } from "../../api";
import { useAuth } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, todayText } from "../../utils/dates";
import { average, formatRating } from "../../utils/stats";

function FeedbackPage({ scope }) {
  const { user } = useAuth();
  const [eventFilter, setEventFilter] = useState("all");

  const { data, loading, error, reload } = useFetch(
    () => Promise.all([getFeedbacks(), getAllClubs()]),
    []
  );

  const feedbacks = useMemo(() => {
    if (!data) return [];
    const [list, clubs] = data;
    return list
      .filter((item) => item.event && (scope === "all" || item.event.clubId === user.clubId))
      .map((item) => ({ ...item, clubName: (clubs.find((c) => c.id === item.event.clubId) || {}).name }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [data, scope, user.clubId]);

  // events that have feedback (for the filter dropdown)
  const eventOptions = useMemo(() => {
    const map = {};
    feedbacks.forEach((item) => {
      map[item.eventId] = item.event.title;
    });
    return Object.entries(map);
  }, [feedbacks]);

  const visible = eventFilter === "all" ? feedbacks : feedbacks.filter((f) => String(f.eventId) === eventFilter);

  const spread = [5, 4, 3, 2, 1].map((stars) => ({
    label: `${stars} star`,
    value: visible.filter((f) => f.rating === stars).length,
  }));

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">{scope === "all" ? "SUPER ADMIN" : "CLUB ADMIN"}</p>
        <h1>{scope === "all" ? "All feedback" : "Event feedback"}</h1>
        <p>Ratings and written feedback submitted by students after events.</p>
      </div>

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={feedbacks.length === 0}
        emptyTitle="No feedback yet"
        emptyText="Feedback appears here after students attend events and rate them."
      >
        <div className="feedback-top">
          <div className="stat-card">
            <span>Average rating</span>
            <b>★ {formatRating(average(visible.map((f) => f.rating)))}</b>
            <small>{visible.length} reviews</small>
          </div>
          <div className="panel feedback-bars">
            <BarList items={spread} />
          </div>
        </div>

        <select className="event-select" value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} aria-label="Filter by event">
          <option value="all">All events</option>
          {eventOptions.map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>

        <div className="review-list spaced">
          {visible.map((item) => (
            <div className="review" key={item.id}>
              <div className="review-top">
                <b>{item.name}</b>
                <StarRating value={item.rating} />
              </div>
              <small>
                {item.event.title}
                {scope === "all" && item.clubName ? ` · ${item.clubName}` : ""} ·{" "}
                {formatDate(todayText(new Date(item.createdAt)))}
              </small>
              <p>{item.comment}</p>
            </div>
          ))}
        </div>
      </DataState>
    </>
  );
}

export default FeedbackPage;
