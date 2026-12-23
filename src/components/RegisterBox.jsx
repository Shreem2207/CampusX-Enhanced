// The "register for this event" form on the event page
import { useState } from "react";
import { createRegistration, getErrorMessage, getEvent } from "../api";
import { useToast } from "../context/ToastContext";
import useForm from "../hooks/useForm";
import { sendMail } from "../utils/email";
import { formatDate } from "../utils/dates";
import { makeTicketId } from "../utils/ticket";
import { validateRegistration } from "../utils/validators";
import FormField from "./FormField";

function RegisterBox({ event, user, onRegistered }) {
  const { showToast } = useToast();
  const form = useForm({ name: user.name, email: user.email || "" }, validateRegistration);
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  async function register(values) {
    setSaving(true);
    setServerError("");

    try {
      // ask the server again, because someone else may have taken the last seat
      const latest = await getEvent(event.id);
      const email = values.email.trim().toLowerCase();

      if (latest.seatsLeft <= 0) {
        setServerError("Sorry, all seats are taken.");
        return;
      }
      const already = latest.registrations.some((r) => r.username === user.username || r.email === email);
      if (already) {
        setServerError("You are already registered for this event.");
        return;
      }

      const registration = await createRegistration({
        eventId: event.id,
        username: user.username,
        name: values.name.trim(),
        email,
        ticketId: makeTicketId(),
        registeredAt: new Date().toISOString(),
        attended: false,
      });

      sendMail({
        to: email,
        subject: `You are registered for ${event.title}`,
        message: `Hi ${registration.name}, your seat for ${event.title} on ${formatDate(event.date)} at ${event.location} is confirmed. Your ticket ID is ${registration.ticketId}.`,
      });

      showToast("You are registered! Your ticket is ready.");
      onRegistered();
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="register-box" onSubmit={form.handleSubmit(register)} noValidate>
      <p className="modal-desc-label">REGISTER FOR THIS EVENT</p>

      <FormField
        label="Full name"
        name="name"
        value={form.values.name}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        error={form.errorOf("name")}
      />
      <FormField
        label="College email"
        name="email"
        type="email"
        value={form.values.email}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        error={form.errorOf("email")}
        placeholder="yourname@chitkara.edu.in"
      />

      {serverError && <p className="auth-error">{serverError}</p>}

      <button type="submit" className="primary-button" disabled={saving}>
        {saving ? "Registering..." : "Confirm registration"} <span>→</span>
      </button>
    </form>
  );
}

export default RegisterBox;
