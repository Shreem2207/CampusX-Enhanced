// Which events did the student join before?
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DataState from "../../components/DataState";
import StarRating from "../../components/StarRating";
import { getStudentData } from "../../api/dashboards";
import { useAuth } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, isUpcoming } from "../../utils/dates";

const TABS = [
  { value: "attended", label: "Attended" },
  { value: "upcoming", label: "Upcoming" },
  { value: "missed", label: "Missed" },
];

function ParticipationHistory() {
  const { user } = useAuth();
  const [tab, setTab] = useState("attended");
  const { data, loading, error, reload } = useFetch(() => getStudentData(user.username), [user.username]);

  const lists = useMemo(() => {
    const regs = data ? data.registrations : [];
    const newestFirst = (a, b) => b.event.date.localeCompare(a.event.date);
    return {
      attended: regs.filter((r) => r.attended).sort(newestFirst),
      upcoming: regs.filter((r) => isUpcoming(r.event)).sort(newestFirst),
      missed: regs.filter((r) => !isUpcoming(r.event) && !r.attended).sort(newestFirst),
    };
  }, [data]);

  const rows = lists[tab];

  function ratingCell(registration) {
    const feedback = data.feedbacks.find((f) => f.eventId === registration.eventId);
    if (feedback) return <StarRating value={feedback.rating} />;
    if (registration.attended) return <Link to={`/events/${registration.eventId}#feedback`}>Rate now</Link>;
    return "—";
  }

  function certificateCell(registration) {
    if (!registration.attended) return "—";
    const has = data.certificates.some((c) => c.eventId === registration.eventId);
    return has ? <span className="status status-approved">Collected</span> : <Link to="/student/certificates">Collect</Link>;
  }

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">STUDENT DASHBOARD</p>
        <h1>Participation history</h1>
        <p>All the events you registered for.</p>
      </div>

      <div className="segmented">
        {TABS.map((item) => (
          <button key={item.value} className={tab === item.value ? "on" : ""} onClick={() => setTab(item.value)}>
            {item.label} {data ? `(${lists[item.value].length})` : ""}
          </button>
        ))}
      </div>

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={rows.length === 0}
        emptyTitle={`No ${tab} events`}
        emptyText="When you take part in events they will show here."
      >
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Club</th>
                <th>My rating</th>
                <th>Certificate</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Link to={`/events/${r.eventId}`}>{r.event.title}</Link>
                  </td>
                  <td>{formatDate(r.event.date)}</td>
                  <td>{r.event.club ? r.event.club.name : "—"}</td>
                  <td>{ratingCell(r)}</td>
                  <td>{certificateCell(r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>
    </>
  );
}

export default ParticipationHistory;
