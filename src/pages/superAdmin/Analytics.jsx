// Super admin: numbers about the whole app
import { useMemo } from "react";
import BarList from "../../components/BarList";
import DataState from "../../components/DataState";
import { getAnalyticsData } from "../../api/dashboards";
import useFetch from "../../hooks/useFetch";
import { isUpcoming } from "../../utils/dates";
import { average, formatRating } from "../../utils/stats";

function Analytics() {
  const { data, loading, error, reload } = useFetch(() => getAnalyticsData(), []);

  // useMemo: calculate everything only when the data changes
  const numbers = useMemo(() => {
    if (!data) return null;
    const { users, clubs, events, certificates, memberships } = data;

    const registrations = events.flatMap((e) => e.registrations);
    const pastEvents = events.filter((e) => !isUpcoming(e));
    const pastRegistrations = pastEvents.flatMap((e) => e.registrations);
    const attendedCount = pastRegistrations.filter((r) => r.attended).length;
    const ratings = events.flatMap((e) => e.feedbacks.map((f) => f.rating));

    // registrations of every club
    const perClub = {};
    events.forEach((event) => {
      const name = event.club ? event.club.name : "Other";
      perClub[name] = (perClub[name] || 0) + event.registeredCount;
    });
    const topClubs = Object.entries(perClub)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const seatFill = events
      .filter((e) => isUpcoming(e))
      .map((e) => ({ label: e.title, value: e.seatPercent }));

    return {
      students: users.filter((u) => u.role === "student").length,
      clubAdmins: users.filter((u) => u.role === "clubAdmin").length,
      approvedClubs: clubs.filter((c) => c.status === "Approved").length,
      inReview: clubs.filter((c) => c.status === "Pending" || c.status === "Under Process").length,
      upcoming: events.length - pastEvents.length,
      past: pastEvents.length,
      registrations: registrations.length,
      attendance: pastRegistrations.length ? Math.round((attendedCount / pastRegistrations.length) * 100) : 0,
      rating: average(ratings),
      reviews: ratings.length,
      certificates: certificates.length,
      memberships: memberships.length,
      topClubs,
      seatFill,
    };
  }, [data]);

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">SUPER ADMIN</p>
        <h1>Analytics</h1>
        <p>A quick look at how CampusX is being used.</p>
      </div>

      <DataState loading={loading && !data} error={error} onRetry={reload}>
        {numbers && (
          <>
            <div className="admin-stats">
              <div className="stat-card">
                <span>Students</span>
                <b>{numbers.students}</b>
                <small>{numbers.clubAdmins} club admins</small>
              </div>
              <div className="stat-card">
                <span>Active clubs</span>
                <b>{numbers.approvedClubs}</b>
                <small>{numbers.inReview} waiting for approval</small>
              </div>
              <div className="stat-card">
                <span>Events</span>
                <b>{numbers.upcoming + numbers.past}</b>
                <small>
                  {numbers.upcoming} upcoming · {numbers.past} past
                </small>
              </div>
              <div className="stat-card">
                <span>Registrations</span>
                <b>{numbers.registrations}</b>
              </div>
              <div className="stat-card">
                <span>Attendance rate</span>
                <b>{numbers.attendance}%</b>
                <small>of past events</small>
              </div>
              <div className="stat-card">
                <span>Average rating</span>
                <b>★ {formatRating(numbers.rating)}</b>
                <small>{numbers.reviews} reviews</small>
              </div>
              <div className="stat-card">
                <span>Certificates</span>
                <b>{numbers.certificates}</b>
                <small>collected</small>
              </div>
              <div className="stat-card">
                <span>Club joins</span>
                <b>{numbers.memberships}</b>
              </div>
            </div>

            <div className="chart-grid">
              <section className="panel">
                <h2>Registrations per club</h2>
                <BarList items={numbers.topClubs} />
              </section>

              <section className="panel">
                <h2>Seats filled (upcoming events)</h2>
                <BarList items={numbers.seatFill} max={100} suffix="%" />
              </section>
            </div>
          </>
        )}
      </DataState>
    </>
  );
}

export default Analytics;
