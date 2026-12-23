// Club admin: create, edit and delete events (POST, PUT, DELETE)
import { useState } from "react";
import { Link } from "react-router-dom";
import DataState from "../../components/DataState";
import EventForm from "../../components/EventForm";
import { createEvent, deleteEvent, getErrorMessage, updateEvent } from "../../api";
import { getClubAdminData } from "../../api/dashboards";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, formatTime } from "../../utils/dates";

function ManageEvents() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, reload } = useFetch(() => getClubAdminData(user.clubId), [user.clubId]);

  // editing: null = form closed, "new" = new event, or the event we are editing
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  async function save(values) {
    setSaving(true);
    try {
      if (editing === "new") {
        await createEvent({ ...values, clubId: user.clubId });
        showToast("Event created.");
      } else {
        await updateEvent({ ...editing, ...values });
        showToast("Event updated.");
      }
      setEditing(null);
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove(event) {
    try {
      await deleteEvent(event.id);
      showToast(`"${event.title}" was deleted.`);
      setDeleteId(null);
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  const events = data ? data.events : [];

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">CLUB ADMIN</p>
        <h1>Manage events</h1>
        <p>Create new events and keep the details up to date.</p>
      </div>

      {editing ? (
        <EventForm
          key={editing === "new" ? "new" : editing.id}
          event={editing === "new" ? null : editing}
          saving={saving}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button className="primary-button" onClick={() => setEditing("new")}>
          + Create event
        </button>
      )}

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={events.length === 0}
        emptyTitle="No events yet"
        emptyText="Press Create event to add your first one."
      >
        <div className="table-wrap spaced">
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>
                    <Link to={`/events/${event.id}`}>{event.title}</Link>
                  </td>
                  <td>
                    {formatDate(event.date)}, {formatTime(event.time)}
                  </td>
                  <td>
                    {event.registeredCount}/{event.seats}
                  </td>
                  <td>
                    {deleteId === event.id ? (
                      <span className="confirm-box">
                        Delete this event?
                        <button className="reject-button" onClick={() => remove(event)}>
                          Yes, delete
                        </button>
                        <button className="nav-login small" onClick={() => setDeleteId(null)}>
                          No
                        </button>
                      </span>
                    ) : (
                      <span className="row-actions">
                        <button className="nav-login small" onClick={() => setEditing(event)}>
                          Edit
                        </button>
                        <button className="reject-button" onClick={() => setDeleteId(event.id)}>
                          Delete
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>
    </>
  );
}

export default ManageEvents;
