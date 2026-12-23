import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import StatusTracker from "../components/StatusTracker";
import DataState from "../components/DataState";
import { createClub, getAllClubs, getErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ADMIN_EMAIL, ALLOWED_DOMAIN, CLUB_CATEGORIES } from "../config";
import useFetch from "../hooks/useFetch";
import useForm from "../hooks/useForm";
import { sendMail } from "../utils/email";
import { statusClass } from "../utils/status";
import { validateClubForm } from "../utils/validators";

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=700&q=80";

function CreateClub() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const form = useForm(
    {
      name: "",
      category: CLUB_CATEGORIES[0],
      description: "",
      tags: "",
      founderName: user.name,
      founderEmail: user.email || "",
      contact: "",
    },
    validateClubForm
  );
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  // clubs requested by this student (we show their status)
  const myRequests = useFetch(() => getAllClubs({ ownerUsername: user.username }), [user.username]);

  async function submit(values) {
    setSaving(true);
    setServerError("");

    try {
      const club = await createClub({
        name: values.name.trim(),
        category: values.category,
        badge: "CAMPUSX",
        description: values.description.trim(),
        tags: values.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        image: DEFAULT_IMAGE,
        status: "Pending",
        baseMembers: 0,
        founder: values.founderName.trim(),
        founderEmail: values.founderEmail.trim().toLowerCase(),
        contact: values.contact.trim(),
        ownerUsername: user.username,
        submittedAt: new Date().toISOString(),
      });

      setSubmitted(club);
      myRequests.reload();
      showToast("Club request sent for approval.");

      sendMail({
        to: club.founderEmail,
        subject: `Club request received: ${club.name}`,
        message: `Hi ${club.founder}, a request to create "${club.name}" was submitted with your email. If this was not you, please contact the CampusX admin.`,
      });
      sendMail({
        to: ADMIN_EMAIL,
        subject: `New club request: ${club.name}`,
        message: `${club.founder} (${club.founderEmail}) has requested a new club called "${club.name}". Please open the super admin dashboard to approve or reject it.`,
      });
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  const common = { onChange: form.handleChange, onBlur: form.handleBlur };
  const requests = myRequests.data || [];

  return (
    <div className="workflow-page container">
      <button className="back-link" onClick={() => navigate("/")}>
        ← Back to CampusX
      </button>

      {submitted ? (
        <section className="success-panel">
          <div className="success-icon">✓</div>
          <p className="eyebrow">REQUEST SUBMITTED</p>
          <h1>Your club idea is in review.</h1>
          <p>
            We emailed {submitted.founderEmail} and the admin team. When the super admin approves it, you become the
            club admin and can create events.
          </p>
          <StatusTracker status={submitted.status} />
          <button
            className="primary-button"
            onClick={() => {
              setSubmitted(null);
              form.reset();
            }}
          >
            Create another club →
          </button>
        </section>
      ) : (
        <>
          <p className="eyebrow">MAKE IT HAPPEN</p>
          <h1 className="workflow-title">
            Create your <span>club.</span>
          </h1>
          <p className="workflow-intro">
            Have an idea for your campus? Tell us about it. Your request will be sent to the super admin for approval.
          </p>

          <form className="club-form" onSubmit={form.handleSubmit(submit)} noValidate>
            <div className="form-heading">
              <span>01</span>
              <div>
                <h3>Club details</h3>
                <p>Give your community a name and a purpose.</p>
              </div>
            </div>

            <FormField label="Club name *" name="name" value={form.values.name} error={form.errorOf("name")} placeholder="e.g. The Photography Circle" {...common} />

            <FormField as="select" label="Category *" name="category" value={form.values.category} {...common}>
              {CLUB_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </FormField>

            <FormField as="textarea" rows="4" label="About the club *" name="description" value={form.values.description} error={form.errorOf("description")} placeholder="What will members do? Who can join?" {...common} />

            <FormField label="Tags (separate with commas)" name="tags" value={form.values.tags} placeholder="photography, creative, beginners" {...common} />

            <div className="form-heading form-heading-spaced">
              <span>02</span>
              <div>
                <h3>Founder details</h3>
                <p>The admin can contact you if more information is needed.</p>
              </div>
            </div>

            <FormField label="Founder name *" name="founderName" value={form.values.founderName} error={form.errorOf("founderName")} {...common} />
            <FormField label="Founder college email *" name="founderEmail" type="email" value={form.values.founderEmail} error={form.errorOf("founderEmail")} placeholder={`yourname${ALLOWED_DOMAIN}`} {...common} />
            <FormField label="Contact phone or email *" name="contact" value={form.values.contact} error={form.errorOf("contact")} placeholder="10 digit phone number or email" {...common} />

            {serverError && <p className="auth-error">{serverError}</p>}

            <button className="primary-button form-submit" type="submit" disabled={saving}>
              {saving ? "Submitting..." : "Submit for approval"} <span>→</span>
            </button>
            <p className="form-note">
              Your request will show as <b>Pending</b> until the super admin reviews it.
            </p>
          </form>
        </>
      )}

      <section className="my-requests">
        <div className="my-requests-top">
          <h2>Your club requests</h2>
          <button className="club-card-btn" onClick={myRequests.reload}>
            Refresh status
          </button>
        </div>

        <DataState
          loading={myRequests.loading && !myRequests.data}
          error={myRequests.error}
          onRetry={myRequests.reload}
          isEmpty={requests.length === 0}
          emptyTitle="No requests yet"
          emptyText="Clubs you request will appear here with their status."
        >
          {requests.map((item) => (
            <article className="my-request-card" key={item.id}>
              <div className="request-title-line">
                <h3>{item.name}</h3>
                <span className={`status ${statusClass(item.status)}`}>{item.status}</span>
              </div>
              <p>{item.category}</p>
              <StatusTracker status={item.status} />
            </article>
          ))}
        </DataState>
      </section>
    </div>
  );
}

export default CreateClub;
