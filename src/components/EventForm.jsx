// Create / edit event form for the club admin
import useForm from "../hooks/useForm";
import { todayText } from "../utils/dates";
import { validateEventForm } from "../utils/validators";
import FormField from "./FormField";

const EMPTY_EVENT = {
  title: "",
  tag: "",
  date: "",
  time: "",
  location: "",
  seats: "",
  description: "",
  organizer: "",
  chiefGuest: "",
  image: "",
};

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&q=80";

function EventForm({ event, saving, onSave, onCancel }) {
  const today = todayText();
  const form = useForm(event || EMPTY_EVENT, (values) => validateEventForm(values, today));

  function submit(values) {
    onSave({
      ...values,
      title: values.title.trim(),
      tag: values.tag.trim().toUpperCase(),
      seats: Number(values.seats),
      image: values.image.trim() || DEFAULT_IMAGE,
    });
  }

  const common = { onChange: form.handleChange, onBlur: form.handleBlur };

  return (
    <form className="panel-form" onSubmit={form.handleSubmit(submit)} noValidate>
      <h3>{event ? "Edit event" : "Create a new event"}</h3>

      <div className="form-grid">
        <FormField label="Event title *" name="title" value={form.values.title} error={form.errorOf("title")} placeholder="e.g. DJ Night" {...common} />
        <FormField label="Tag *" name="tag" value={form.values.tag} error={form.errorOf("tag")} placeholder="e.g. DJ NIGHT" {...common} />
        <FormField label="Date *" name="date" type="date" value={form.values.date} error={form.errorOf("date")} {...common} />
        <FormField label="Start time *" name="time" type="time" value={form.values.time} error={form.errorOf("time")} {...common} />
        <FormField label="Location *" name="location" value={form.values.location} error={form.errorOf("location")} placeholder="e.g. Amphitheatre" {...common} />
        <FormField label="Total seats *" name="seats" type="number" min="1" value={form.values.seats} error={form.errorOf("seats")} placeholder="e.g. 100" {...common} />
        <FormField label="Organizer" name="organizer" value={form.values.organizer} placeholder="Event lead name" {...common} />
        <FormField label="Chief guest" name="chiefGuest" value={form.values.chiefGuest} placeholder="Optional" {...common} />
      </div>

      <FormField as="textarea" rows="4" label="Description *" name="description" value={form.values.description} error={form.errorOf("description")} placeholder="What will happen in this event?" {...common} />
      <FormField label="Image link (optional)" name="image" value={form.values.image} placeholder="https://..." {...common} />

      <div className="form-actions">
        <button type="submit" className="primary-button" disabled={saving}>
          {saving ? "Saving..." : event ? "Save changes" : "Create event"}
        </button>
        <button type="button" className="nav-login" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default EventForm;
