// Super admin: approve or reject the clubs students asked for
import { useState } from "react";
import DataState from "../../components/DataState";
import StatusTracker from "../../components/StatusTracker";
import { findUserByUsername, getAllClubs, getErrorMessage, updateClub, updateUser } from "../../api";
import { useToast } from "../../context/ToastContext";
import { ROLES } from "../../config";
import useFetch from "../../hooks/useFetch";
import { formatDate, todayText } from "../../utils/dates";
import { getMailLog, sendMail } from "../../utils/email";
import { STATUSES, statusClass } from "../../utils/status";

function mailTextFor(club, status) {
  if (status === "Approved") return `Good news ${club.founder}! "${club.name}" is approved. You are now the club admin and can create events.`;
  if (status === "Rejected") return `Hi ${club.founder}, sorry, "${club.name}" was not approved this time.`;
  if (status === "Under Process") return `Hi ${club.founder}, the admin has started working on "${club.name}".`;
  return `Hi ${club.founder}, "${club.name}" is back in the pending queue.`;
}

function ApproveClubs() {
  const { showToast } = useToast();
  const { data, loading, error, reload } = useFetch(() => getAllClubs(), []);
  const [filter, setFilter] = useState("Pending");
  const [mailLog, setMailLog] = useState(() => getMailLog());

  // only the requests made by students have a founder
  const requests = (data || []).filter((club) => club.ownerUsername);
  const visible = requests.filter((club) => filter === "All" || club.status === filter);
  const countOf = (status) => requests.filter((club) => club.status === status).length;

  async function changeStatus(club, status) {
    if (club.status === status) return;

    try {
      await updateClub({ ...club, status });

      // when a club is approved, its founder becomes the club admin
      if (status === "Approved") {
        const founder = await findUserByUsername(club.ownerUsername);
        if (founder && founder.role === ROLES.student) {
          await updateUser({ ...founder, role: ROLES.clubAdmin, clubId: club.id });
        }
      }

      await sendMail({
        to: club.founderEmail,
        subject: `Your club "${club.name}" is now: ${status}`,
        message: mailTextFor(club, status),
      });
      setMailLog(getMailLog());
      showToast(`"${club.name}" marked as ${status}.`);
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">SUPER ADMIN</p>
        <h1>Approve clubs</h1>
        <p>Review the club requests. The founder of an approved club becomes its club admin.</p>
      </div>

      <div className="admin-stats">
        <div className="stat-card stat-pending">
          <span>In review</span>
          <b>{countOf("Pending") + countOf("Under Process")}</b>
          <small>Needs your attention</small>
        </div>
        <div className="stat-card">
          <span>Approved</span>
          <b>{countOf("Approved")}</b>
        </div>
        <div className="stat-card">
          <span>Rejected</span>
          <b>{countOf("Rejected")}</b>
        </div>
        <div className="stat-card">
          <span>Total requests</span>
          <b>{requests.length}</b>
        </div>
      </div>

      <div className="requests-heading">
        <h2>Club applications</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter requests">
          <option>All</option>
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={visible.length === 0}
        emptyTitle="No applications here"
        emptyText="When a student asks for a new club, it will appear here."
      >
        <div className="request-list">
          {visible.map((club) => (
            <article className="request-card" key={club.id}>
              <div className="request-card-top">
                <div className="club-initial">{club.name.charAt(0).toUpperCase()}</div>
                <div className="request-main">
                  <div className="request-title-line">
                    <h3>{club.name}</h3>
                    <span className={`status ${statusClass(club.status)}`}>{club.status}</span>
                  </div>
                  <p>
                    {club.category} · Submitted {club.submittedAt ? formatDate(todayText(new Date(club.submittedAt))) : "—"}
                  </p>
                </div>
              </div>

              <p className="request-description">{club.description}</p>

              <div className="request-meta">
                <span>
                  <b>Founder</b>
                  {club.founder}
                </span>
                <span>
                  <b>Founder email</b>
                  {club.founderEmail}
                </span>
                <span>
                  <b>Contact</b>
                  {club.contact}
                </span>
              </div>

              <StatusTracker status={club.status} />

              <div className="status-control">
                <span>Change status</span>
                <div className="status-buttons">
                  {STATUSES.map((status) => (
                    <button
                      key={status}
                      className={club.status === status ? `status-button on ${statusClass(status)}` : "status-button"}
                      onClick={() => changeStatus(club, status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </DataState>

      <section className="mail-log">
        <h2>Email activity</h2>
        {mailLog.length === 0 ? (
          <p className="field-note">No emails sent yet.</p>
        ) : (
          mailLog.slice(0, 6).map((mail) => (
            <div className="mail-row" key={mail.id}>
              <b>{mail.subject}</b>
              <span>
                To {mail.to} · {mail.sentAt} · {mail.delivered ? "Delivered" : "Saved in log (email service not set up)"}
              </span>
            </div>
          ))
        )}
      </section>
    </>
  );
}

export default ApproveClubs;
