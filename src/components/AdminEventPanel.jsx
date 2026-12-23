// Only club admins and super admin see this: event details + attendee list
import { formatDate, formatDateTime, formatTime } from "../utils/dates";

function AdminEventPanel({ event }) {
  const details = [
    ["Hosted by", event.club ? event.club.name : "—"],
    ["Organizer", event.organizer || "—"],
    ["Chief guest", event.chiefGuest || "—"],
    ["Date", formatDate(event.date)],
    ["Starts at", formatTime(event.time)],
    ["Venue", event.location],
  ];

  return (
    <div className="admin-event-panel">
      <p className="modal-desc-label">INTERNAL DETAILS (ADMIN ONLY)</p>
      <div className="admin-detail-grid">
        {details.map(([label, value]) => (
          <div className="admin-detail" key={label}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>

      <div className="attendee-head">
        <p className="modal-desc-label">REGISTERED STUDENTS</p>
        <span className="seat-pill">
          {event.registeredCount} registered · {event.seatsLeft} seats left
        </span>
      </div>

      {event.registrations.length === 0 ? (
        <p className="field-note">No one has registered yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Ticket ID</th>
                <th>Registered at</th>
                <th>Attended</th>
              </tr>
            </thead>
            <tbody>
              {event.registrations.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td>{item.ticketId}</td>
                  <td>{formatDateTime(item.registeredAt)}</td>
                  <td>{item.attended ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminEventPanel;
