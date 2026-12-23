import { Link } from "react-router-dom";
import DataState from "../../components/DataState";
import { getClubAdminData } from "../../api/dashboards";
import { useAuth } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, isUpcoming } from "../../utils/dates";
import { average, formatRating } from "../../utils/stats";

function ClubAdminOverview() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => getClubAdminData(user.clubId), [user.clubId]);

  if (!user.clubId) {
    return <div className="state-box">No club is assigned to your account yet. Please contact the super admin.</div>;
  }

  const upcoming = data ? data.events.filter((e) => isUpcoming(e)) : [];
  const totalRegistrations = data ? data.events.reduce((sum, e) => sum + e.registeredCount, 0) : 0;
  const allRatings = data ? data.events.flatMap((e) => e.feedbacks.map((f) => f.rating)) : [];

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">CLUB ADMIN</p>
        <h1>{data ? data.club.name : "Your club"}</h1>
        <p>Create events, manage registrations and talk to your members.</p>
      </div>

      <DataState loading={loading && !data} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="admin-stats">
              <div className="stat-card">
                <span>Total members</span>
                <b>{data.club.totalMembers}</b>
              </div>
              <div className="stat-card">
                <span>Upcoming events</span>
                <b>{upcoming.length}</b>
                <small>{data.events.length} events in total</small>
              </div>
              <div className="stat-card">
                <span>Registrations</span>
                <b>{totalRegistrations}</b>
              </div>
              <div className="stat-card">
                <span>Average rating</span>
                <b>★ {formatRating(average(allRatings))}</b>
                <small>{allRatings.length} reviews</small>
              </div>
            </div>

            <section className="panel">
              <div className="panel-top">
                <h2>Upcoming events</h2>
                <Link to="/club-admin/events" className="text-button">
                  Manage events →
                </Link>
              </div>
              {upcoming.length === 0 ? (
                <p className="field-note">No upcoming events. Create one from Manage events.</p>
              ) : (
                <div className="list">
                  {upcoming.map((event) => (
                    <Link to={`/events/${event.id}`} className="list-row" key={event.id}>
                      <div>
                        <b>{event.title}</b>
                        <span>
                          {formatDate(event.date)} · {event.location}
                        </span>
                      </div>
                      <span className={`seat-pill seat-${event.seatLevel}`}>
                        {event.registeredCount}/{event.seats} registered
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="panel">
              <h2>Latest announcements</h2>
              {data.announcements.length === 0 ? (
                <p className="field-note">You have not published any announcement.</p>
              ) : (
                <div className="announcement-list">
                  {data.announcements.slice(0, 3).map((item) => (
                    <div className="announcement" key={item.id}>
                      <b>{item.title}</b>
                      <p>{item.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </DataState>
    </>
  );
}

export default ClubAdminOverview;
