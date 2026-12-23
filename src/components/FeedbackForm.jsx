// Star rating + written feedback. Shown only to students who attended the event.
import { useState } from "react";
import { createFeedback, getErrorMessage } from "../api";
import { useToast } from "../context/ToastContext";
import useForm from "../hooks/useForm";
import { validateFeedback } from "../utils/validators";
import FormField from "./FormField";
import StarRating from "./StarRating";

function FeedbackForm({ event, user, onSubmitted }) {
  const { showToast } = useToast();
  const form = useForm({ rating: 0, comment: "" }, validateFeedback);
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(values) {
    setSaving(true);
    setServerError("");
    try {
      await createFeedback({
        eventId: event.id,
        username: user.username,
        name: user.name,
        rating: values.rating,
        comment: values.comment.trim(),
        createdAt: new Date().toISOString(),
      });
      showToast("Thanks! Your feedback was submitted.");
      onSubmitted();
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="register-box" id="feedback" onSubmit={form.handleSubmit(save)} noValidate>
      <p className="modal-desc-label">RATE THIS EVENT</p>

      <div>
        <StarRating value={form.values.rating} onChange={(n) => form.setValue("rating", n)} />
        {form.errorOf("rating") && <small className="field-message">{form.errorOf("rating")}</small>}
      </div>

      <FormField
        as="textarea"
        label="Your feedback"
        name="comment"
        rows="4"
        value={form.values.comment}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        error={form.errorOf("comment")}
        placeholder="What did you like? What can be better?"
      />

      {serverError && <p className="auth-error">{serverError}</p>}

      <button type="submit" className="primary-button" disabled={saving}>
        {saving ? "Sending..." : "Submit feedback"}
      </button>
    </form>
  );
}

export default FeedbackForm;
