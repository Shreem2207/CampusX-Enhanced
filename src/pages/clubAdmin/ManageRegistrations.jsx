// Club admin: see who registered and mark who attended
import { useState } from "react";
import DataState from "../../components/DataState";
import SeatMeter from "../../components/SeatMeter";
import { deleteRegistration, getErrorMessage, updateRegistration } from "../../api";
import { getClubAdminData } from "../../api/dashboards";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, formatDateTime, isUpcoming, todayText } from "../../utils/dates";

function ManageRegistrations() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, reload } = useFetch(() => getClubAdminData(user.clubId), [user.clubId]);
  const [selectedId, setSelectedId] = useState("");

  const events = data ? data.events : [];
  const event = events.find((e) => String(e.id) === selectedId) || events[0];

  // attendance can be marked only when the event day has come
  const started = event ? event.date <= todayText() : false;

  async function toggleAttended(registration) {
    try {
      await updateRegistration({ ...registration, attended: !registration.attended });
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  async function remove(registration) {
    try {
      await deleteRegistration(registration.id);
      showToast(`${registration.name} was removed from the event.`);
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">CLUB ADMIN</p>
        <h1>Registrations</h1>
        <p>Check seats and mark attendance. Students who attended can rate the event and get a certificate.</p>
      </div>

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={events.length === 0}
        emptyTitle="No events yet"
        emptyText="Create an event first."
      >
        {event && (
          <>
            <select
              className="event-select"
              value={event.id}
              onChange={(e) => setSelectedId(e.target.value)}
              aria-label="Choose event"
            >
              {events.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} ({formatDate(item.date)}){isUpcoming(item) ? "" : " - past"}
                </option>
              ))}
            </select>

            <SeatMeter seats={event.seats} registered={event.registeredCount} />

            {!started && (
              <p className="field-note spaced">Attendance can be marked from the day of the event.</p>
            )}

            {event.registrations.length === 0 ? (
              <div className="state-box state-empty">
                <h3>No registrations yet</h3>
              </div>
            ) : (
              <div className="table-wrap spaced">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Ticket</th>
                      <th>Registered</th>
                      <th>Attended</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.registrations.map((r) => (
                      <tr key={r.id}>
                        <td>{r.name}</td>
                        <td>{r.email}</td>
                        <td>{r.ticketId}</td>
                        <td>{formatDateTime(r.registeredAt)}</td>
                        <td>
                          <button
                            className={r.attended ? "status status-approved" : "status status-pending"}
                            disabled={!started}
                            onClick={() => toggleAttended(r)}
                          >
                            {r.attended ? "Attended ✓" : "Mark attended"}
                          </button>
                        </td>
                        <td>
                          <button className="reject-button" onClick={() => remove(r)}>
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </DataState>
    </>
  );
}

export default ManageRegistrations;
