// Club admin: publish announcements for the club members
import { useState } from "react";
import DataState from "../../components/DataState";
import FormField from "../../components/FormField";
import { createAnnouncement, deleteAnnouncement, getErrorMessage } from "../../api";
import { getClubAdminData } from "../../api/dashboards";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import useForm from "../../hooks/useForm";
import { formatDate, todayText } from "../../utils/dates";
import { validateAnnouncement } from "../../utils/validators";

function Announcements() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, reload } = useFetch(() => getClubAdminData(user.clubId), [user.clubId]);
  const form = useForm({ title: "", message: "" }, validateAnnouncement);
  const [saving, setSaving] = useState(false);

  async function publish(values) {
    setSaving(true);
    try {
      await createAnnouncement({
        clubId: user.clubId,
        title: values.title.trim(),
        message: values.message.trim(),
        author: user.username,
        createdAt: new Date().toISOString(),
      });
      showToast("Announcement published.");
      form.reset();
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    try {
      await deleteAnnouncement(id);
      showToast("Announcement deleted.");
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  const list = data ? data.announcements : [];

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">CLUB ADMIN</p>
        <h1>Announcements</h1>
        <p>Members of your club see these on their dashboard and on the club page.</p>
      </div>

      <form className="panel-form" onSubmit={form.handleSubmit(publish)} noValidate>
        <FormField label="Title *" name="title" value={form.values.title} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errorOf("title")} placeholder="e.g. Practice moved to Thursday" />
        <FormField as="textarea" rows="3" label="Message *" name="message" value={form.values.message} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errorOf("message")} placeholder="Write the announcement..." />
        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Publishing..." : "Publish announcement"}
          </button>
        </div>
      </form>

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={list.length === 0}
        emptyTitle="No announcements yet"
        emptyText="Your published announcements will show here."
      >
        <div className="announcement-list spaced">
          {list.map((item) => (
            <div className="announcement" key={item.id}>
              <b>{item.title}</b>
              <p>{item.message}</p>
              <div className="announcement-foot">
                <small>{formatDate(todayText(new Date(item.createdAt)))}</small>
                <button className="reject-button" onClick={() => remove(item.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </DataState>
    </>
  );
}

export default Announcements;
