import { useEffect, useMemo, useRef, useState } from "react";
import EventCard from "../components/EventCard";
import DataState from "../components/DataState";
import { getEvents } from "../api";
import { useAuth } from "../context/AuthContext";
import useDebounce from "../hooks/useDebounce";
import useFetch from "../hooks/useFetch";
import { filterEventsByTime, sortByDate } from "../utils/filters";

const TIME_FILTERS = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
  { value: "all", label: "All" },
];

function Events() {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [when, setWhen] = useState("upcoming");
  const searchRef = useRef(null);

  // The api is called only after the user stops typing for 400ms
  const search = useDebounce(text, 400);
  const { data, loading, error, reload } = useFetch(() => getEvents(search), [search]);

  // press "/" anywhere to jump to the search box
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "/" && document.activeElement !== searchRef.current) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const events = useMemo(
    () => sortByDate(filterEventsByTime(data || [], when), when === "past"),
    [data, when]
  );

  const waiting = text !== search;

  return (
    <div className="container events-page">
      <div className="events-header">
        <h1>EVENTS</h1>
        <p>DJ nights, jamming, workshops and more. Seats are updated live.</p>
      </div>

      <div className="toolbar">
        <input
          ref={searchRef}
          className="toolbar-search"
          type="search"
          placeholder='Search events... (press "/" to focus)'
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Search events"
        />

        <div className="segmented">
          {TIME_FILTERS.map((item) => (
            <button
              key={item.value}
              className={when === item.value ? "on" : ""}
              onClick={() => setWhen(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <p className="field-note toolbar-note">
        {waiting ? "Searching..." : `${events.length} ${events.length === 1 ? "event" : "events"}${search ? ` for "${search}"` : ""}`}
      </p>

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={events.length === 0}
        emptyTitle="No events found"
        emptyText={search ? `Nothing matches "${search}". Try another word.` : "No events in this list."}
      >
        <div className={loading ? "dim" : ""}>
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              registered={Boolean(user && event.registrations.some((r) => r.username === user.username))}
            />
          ))}
        </div>
      </DataState>
    </div>
  );
}

export default Events;
