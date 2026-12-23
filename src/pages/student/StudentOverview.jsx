import { Link } from "react-router-dom";
import DataState from "../../components/DataState";
import { getStudentData } from "../../api/dashboards";
import { useAuth } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";
import { daysLeftText, formatDate, formatTime, isUpcoming, todayText } from "../../utils/dates";

function StudentOverview() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => getStudentData(user.username), [user.username]);

  const upcoming = data ? data.registrations.filter((r) => isUpcoming(r.event)) : [];
  const attended = data ? data.registrations.filter((r) => r.attended) : [];

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">STUDENT DASHBOARD</p>
        <h1>Hello, {user.name.split(" ")[0]}</h1>
        <p>Your reminders, tickets and club updates in one place.</p>
      </div>

      <DataState loading={loading && !data} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="admin-stats">
              <div className="stat-card">
                <span>Clubs joined</span>
                <b>{data.clubs.length}</b>
              </div>
              <div className="stat-card">
                <span>Upcoming events</span>
                <b>{upcoming.length}</b>
                <small>You are registered</small>
              </div>
              <div className="stat-card">
                <span>Events attended</span>
                <b>{attended.length}</b>
              </div>
              <div className="stat-card">
                <span>Certificates</span>
                <b>{data.certificates.length}</b>
                <small>{attended.length - data.certificates.length} to collect</small>
              </div>
            </div>

            <section className="panel">
              <h2>🔔 Event reminders</h2>
              {data.reminders.length === 0 ? (
                <p className="field-note">No events in the next 7 days. Register for an event to get reminders.</p>
              ) : (
                <div className="list">
                  {data.reminders.map((item) => (
                    <Link to={`/events/${item.event.id}`} className="list-row" key={item.event.id}>
                      <div>
                        <b>{item.event.title}</b>
                        <span>
                          {formatDate(item.event.date)} at {formatTime(item.event.time)} · {item.event.location}
                        </span>
                      </div>
                      <span className={item.daysLeft <= 1 ? "status status-pending" : "status status-under-process"}>
                        {daysLeftText(item.daysLeft)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="panel">
              <h2>My upcoming tickets</h2>
              {upcoming.length === 0 ? (
                <p className="field-note">
                  You have not registered for any upcoming event. <Link to="/events">Explore events →</Link>
                </p>
              ) : (
                <div className="list">
                  {upcoming.map((r) => (
                    <Link to={`/events/${r.event.id}`} className="list-row" key={r.id}>
                      <div>
                        <b>{r.event.title}</b>
                        <span>Ticket {r.ticketId}</span>
                      </div>
                      <span>{formatDate(r.event.date)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="panel">
              <h2>Announcements from my clubs</h2>
              {data.announcements.length === 0 ? (
                <p className="field-note">
                  No announcements. Join a club to see its updates here. <Link to="/">Find clubs →</Link>
                </p>
              ) : (
                <div className="announcement-list">
                  {data.announcements.slice(0, 4).map((item) => (
                    <div className="announcement" key={item.id}>
                      <small>{item.clubName}</small>
                      <b>{item.title}</b>
                      <p>{item.message}</p>
                      <small>{formatDate(todayText(new Date(item.createdAt)))}</small>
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

export default StudentOverview;
