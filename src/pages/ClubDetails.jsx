// Page of one club. The url is /clubs/:clubId (dynamic route)
import { Link, useParams } from "react-router-dom";
import DataState from "../components/DataState";
import EventCard from "../components/EventCard";
import StarRating from "../components/StarRating";
import { getErrorMessage, joinClub, leaveClub } from "../api";
import { getClubDetails } from "../api/dashboards";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ROLES } from "../config";
import useFetch from "../hooks/useFetch";
import { formatDate, todayText } from "../utils/dates";
import { formatRating } from "../utils/stats";

function ClubDetails() {
  const { clubId } = useParams();
  const { user, openLogin } = useAuth();
  const { showToast } = useToast();

  const username = user ? user.username : "";
  const { data, loading, error, reload } = useFetch(() => getClubDetails(clubId, username), [clubId, username]);

  async function toggleMembership() {
    try {
      if (data.membershipId) {
        await leaveClub(data.membershipId);
        showToast(`You left ${data.club.name}.`);
      } else {
        await joinClub(data.club.id, user.username);
        showToast(`Welcome to ${data.club.name}!`);
      }
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  return (
    <div className="container detail-page">
      <Link to="/" state={{ scrollTo: "explore-clubs" }} className="back-link">
        ← Back to clubs
      </Link>

      <DataState loading={loading && !data} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="detail-hero">
              <img src={data.club.image} alt={data.club.name} />
              <span className="event-tag">{data.club.badge}</span>
            </div>

            <div className="detail-body">
              <p className="modal-category">{data.club.category.toUpperCase()}</p>
              <h1 className="detail-title">{data.club.name}</h1>
              <p className="modal-desc">{data.club.description}</p>

              <div className="modal-tags">
                {data.club.tags.map((tag) => (
                  <span className="club-card-tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>

              <div className="club-numbers">
                <div className="stat-card">
                  <span>Total members</span>
                  <b>{data.club.totalMembers}</b>
                </div>
                <div className="stat-card">
                  <span>Rating</span>
                  <b>★ {formatRating(data.club.rating)}</b>
                  <small>{data.club.ratingCount} reviews</small>
                </div>
                <div className="stat-card">
                  <span>Events hosted</span>
                  <b>{data.club.eventCount}</b>
                </div>
              </div>

              {user && user.role === ROLES.student ? (
                <button
                  className={data.membershipId ? "nav-login" : "primary-button"}
                  onClick={toggleMembership}
                >
                  {data.membershipId ? "Leave club" : "Join this club"}
                </button>
              ) : (
                !user && (
                  <button className="primary-button" onClick={openLogin}>
                    Log in to join this club
                  </button>
                )
              )}

              <h2 className="detail-subtitle">Announcements</h2>
              {data.announcements.length === 0 ? (
                <p className="field-note">No announcements from this club yet.</p>
              ) : (
                <div className="announcement-list">
                  {data.announcements.map((item) => (
                    <div className="announcement" key={item.id}>
                      <b>{item.title}</b>
                      <p>{item.message}</p>
                      <small>{formatDate(todayText(new Date(item.createdAt)))}</small>
                    </div>
                  ))}
                </div>
              )}

              <h2 className="detail-subtitle">Events by this club</h2>
              {data.events.length === 0 ? (
                <p className="field-note">This club has no events yet.</p>
              ) : (
                data.events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    registered={Boolean(user && event.registrations.some((r) => r.username === user.username))}
                  />
                ))
              )}
            </div>
          </>
        )}
      </DataState>
    </div>
  );
}

export default ClubDetails;
