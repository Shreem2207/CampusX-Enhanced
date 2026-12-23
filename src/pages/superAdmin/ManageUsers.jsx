// Super admin: see all users, change their role and delete them
import { useState } from "react";
import DataState from "../../components/DataState";
import { deleteUser, getAllClubs, getErrorMessage, getUsers, updateUser } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { ROLES, ROLE_LABEL } from "../../config";
import useDebounce from "../../hooks/useDebounce";
import useFetch from "../../hooks/useFetch";

// one row of the table. It keeps the role / club the admin is choosing
function UserRow({ person, clubs, isMe, onSave, onDelete }) {
  const [role, setRole] = useState(person.role);
  const [clubId, setClubId] = useState(person.clubId || "");
  const [confirming, setConfirming] = useState(false);

  const changed = role !== person.role || String(clubId) !== String(person.clubId || "");
  const needsClub = role === ROLES.clubAdmin && !clubId;

  return (
    <tr>
      <td>
        <b>{person.name}</b>
        <br />
        <small>{person.username}</small>
      </td>
      <td>{person.email || "—"}</td>
      <td>
        <select value={role} onChange={(e) => setRole(e.target.value)} disabled={isMe} aria-label={`Role of ${person.name}`}>
          {Object.values(ROLES).map((value) => (
            <option key={value} value={value}>
              {ROLE_LABEL[value]}
            </option>
          ))}
        </select>
      </td>
      <td>
        {role === ROLES.clubAdmin ? (
          <select value={clubId} onChange={(e) => setClubId(e.target.value)} aria-label={`Club of ${person.name}`}>
            <option value="">Choose club</option>
            {clubs.map((club) => (
              <option key={club.id} value={club.id}>
                {club.name}
              </option>
            ))}
          </select>
        ) : (
          "—"
        )}
      </td>
      <td>
        {confirming ? (
          <span className="confirm-box">
            Delete?
            <button className="reject-button" onClick={() => onDelete(person)}>
              Yes
            </button>
            <button className="nav-login small" onClick={() => setConfirming(false)}>
              No
            </button>
          </span>
        ) : (
          <span className="row-actions">
            <button
              className="approve-button"
              disabled={!changed || needsClub}
              onClick={() => onSave({ ...person, role, clubId: role === ROLES.clubAdmin ? Number(clubId) : null })}
            >
              Save
            </button>
            <button className="reject-button" disabled={isMe} onClick={() => setConfirming(true)}>
              Delete
            </button>
          </span>
        )}
      </td>
    </tr>
  );
}

function ManageUsers() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [text, setText] = useState("");
  const search = useDebounce(text, 400);

  const usersRequest = useFetch(() => getUsers(search), [search]);
  const clubsRequest = useFetch(() => getAllClubs({ status: "Approved" }), []);

  async function save(person) {
    try {
      await updateUser(person);
      showToast(`${person.name} is now ${ROLE_LABEL[person.role]}.`);
      usersRequest.reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  async function remove(person) {
    try {
      await deleteUser(person.id);
      showToast(`${person.name} was deleted.`);
      usersRequest.reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  const users = usersRequest.data || [];

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">SUPER ADMIN</p>
        <h1>Manage users</h1>
        <p>Change roles, assign a club to a club admin or remove an account.</p>
      </div>

      <input
        className="toolbar-search"
        type="search"
        placeholder="Search by name, username or email..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Search users"
      />

      <DataState
        loading={usersRequest.loading && !usersRequest.data}
        error={usersRequest.error}
        onRetry={usersRequest.reload}
        isEmpty={users.length === 0}
        emptyTitle="No users found"
        emptyText={`Nobody matches "${search}".`}
      >
        <div className="table-wrap spaced">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Club</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((person) => (
                <UserRow
                  key={`${person.id}-${person.role}-${person.clubId}`}
                  person={person}
                  clubs={clubsRequest.data || []}
                  isMe={person.id === user.id}
                  onSave={save}
                  onDelete={remove}
                />
              ))}
            </tbody>
          </table>
        </div>
      </DataState>
    </>
  );
}

export default ManageUsers;
