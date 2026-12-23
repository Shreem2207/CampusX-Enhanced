import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Hero from "../components/Hero";
import SearchClubs from "../components/SearchClubs";
import ClubCard from "../components/ClubCard";
import EventCard from "../components/EventCard";
import DataState from "../components/DataState";
import { getClubsWithStats, getEvents } from "../api";
import { useAuth } from "../context/AuthContext";
import { DASHBOARD_PATH } from "../config";
import useDebounce from "../hooks/useDebounce";
import useFetch from "../hooks/useFetch";
import { isUpcoming } from "../utils/dates";
import { filterClubs, sortByDate } from "../utils/filters";

function Home() {
  const { user, openLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [query, setQuery] = useState("");
  const search = useDebounce(query, 300);

  const clubsRequest = useFetch(() => getClubsWithStats({ status: "Approved" }), []);
  const eventsRequest = useFetch(() => getEvents(), []);

  // scroll to the clubs section when we come from another page
  useEffect(() => {
    if (location.state?.scrollTo) {
      document.getElementById(location.state.scrollTo)?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.state]);

  const clubs = useMemo(() => filterClubs(clubsRequest.data || [], search), [clubsRequest.data, search]);

  const happeningSoon = useMemo(() => {
    const upcoming = (eventsRequest.data || []).filter((event) => isUpcoming(event));
    return sortByDate(upcoming).slice(0, 3);
  }, [eventsRequest.data]);

  return (
    <>
      <Hero />

      {user && (
        <div className="member-welcome container">
          <div>
            <span className="eyebrow">WELCOME TO YOUR CAMPUS</span>
            <h2>Hey, {user.name.split(" ")[0]} 👋</h2>
            <p>Open your dashboard to see reminders, tickets and certificates.</p>
          </div>

          <button className="primary-button" onClick={() => navigate(DASHBOARD_PATH[user.role])}>
            Go to my dashboard
          </button>
        </div>
      )}

      {!user && (
        <div className="join-strip container">
          <div>
            <span className="eyebrow">YOUR IDEA, YOUR COMMUNITY</span>
            <h2>Join clubs and register for events</h2>
            <p>Log in to get tickets, reminders and certificates.</p>
          </div>

          <button className="primary-button" onClick={openLogin}>
            Log in or sign up <span>→</span>
          </button>
        </div>
      )}

      <div className="container">
        {happeningSoon.length > 0 && (
          <section className="soon">
            <div className="explore-heading">
              <h2>HAPPENING SOON</h2>
              <button className="text-button" onClick={() => navigate("/events")}>
                See all events →
              </button>
            </div>
            <div className="soon-list">
              {happeningSoon.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  registered={Boolean(user && event.registrations.some((r) => r.username === user.username))}
                />
              ))}
            </div>
          </section>
        )}

        <SearchClubs query={query} setQuery={setQuery} />

        <section id="explore-clubs" className="explore">
          <div className="explore-heading">
            <h2>EXPLORE CLUBS</h2>
            <span className="explore-count">{clubs.length} clubs</span>
          </div>

          <DataState
            loading={clubsRequest.loading && !clubsRequest.data}
            error={clubsRequest.error}
            onRetry={clubsRequest.reload}
            isEmpty={clubs.length === 0}
            emptyTitle="No clubs found"
            emptyText={search ? `No clubs match "${search}". Try a different hobby.` : "No clubs yet."}
          >
            <div className="club-grid">
              {clubs.map((club) => (
                <ClubCard key={club.id} club={club} />
              ))}
            </div>
          </DataState>
        </section>
      </div>
    </>
  );
}

export default Home;
