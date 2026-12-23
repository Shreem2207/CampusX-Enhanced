import { Link } from "react-router-dom";
import DataState from "../../components/DataState";
import { getErrorMessage, leaveClub } from "../../api";
import { getStudentData } from "../../api/dashboards";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { formatDate, todayText } from "../../utils/dates";
import { formatRating } from "../../utils/stats";

function MyClubs() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, reload } = useFetch(() => getStudentData(user.username), [user.username]);
  const clubs = data ? data.clubs : [];

  async function leave(club) {
    try {
      await leaveClub(club.membershipId);
      showToast(`You left ${club.name}.`);
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">STUDENT DASHBOARD</p>
        <h1>My clubs</h1>
        <p>Clubs you have joined.</p>
      </div>

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={clubs.length === 0}
        emptyTitle="You have not joined any club"
        emptyText="Open a club page and press Join."
      >
        <div className="list">
          {clubs.map((club) => (
            <div className="list-row" key={club.id}>
              <div>
                <b>
                  <Link to={`/clubs/${club.id}`}>{club.name}</Link>
                </b>
                <span>
                  {club.totalMembers} members · ★ {formatRating(club.rating)} · joined{" "}
                  {formatDate(todayText(new Date(club.joinedAt)))}
                </span>
              </div>
              <button className="nav-login" onClick={() => leave(club)}>
                Leave
              </button>
            </div>
          ))}
        </div>
      </DataState>
    </>
  );
}

export default MyClubs;
