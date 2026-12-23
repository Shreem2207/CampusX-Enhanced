// Bell icon with the upcoming event reminders of the student
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getReminderList } from "../api/dashboards";
import useFetch from "../hooks/useFetch";
import { daysLeftText, formatTime } from "../utils/dates";

function NotificationBell({ username }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const { data: reminders } = useFetch(() => getReminderList(username), [username]);

  // close the list when the user clicks anywhere outside of it
  useEffect(() => {
    function handleClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const list = reminders || [];

  return (
    <div className="bell" ref={boxRef}>
      <button className="bell-button" onClick={() => setOpen(!open)} aria-label="Event reminders">
        🔔
        {list.length > 0 && <span className="bell-count">{list.length}</span>}
      </button>

      {open && (
        <div className="bell-panel">
          <h4>Event reminders</h4>
          {list.length === 0 ? (
            <p className="field-note">No events in the next 7 days.</p>
          ) : (
            list.map((item) => (
              <Link
                key={item.event.id}
                to={`/events/${item.event.id}`}
                className="bell-item"
                onClick={() => setOpen(false)}
              >
                <b>{item.event.title}</b>
                <span>
                  {daysLeftText(item.daysLeft)} at {formatTime(item.event.time)}
                </span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
