import { lazy, Suspense, useState } from "react";
import DataState from "../../components/DataState";
import { createCertificate, getErrorMessage } from "../../api";
import { getStudentData } from "../../api/dashboards";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { formatDate } from "../../utils/dates";
import { makeCertificateId } from "../../utils/ticket";

// the certificate popup is downloaded only when it is needed (lazy loading)
const CertificateView = lazy(() => import("../../components/CertificateView"));

function Certificates() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, reload } = useFetch(() => getStudentData(user.username), [user.username]);
  const [viewing, setViewing] = useState(null);

  // only events where the student was marked as attended can give a certificate
  const attended = data ? data.registrations.filter((r) => r.attended) : [];

  function certificateFor(eventId) {
    return data.certificates.find((c) => c.eventId === eventId);
  }

  async function collect(registration) {
    try {
      const certificate = await createCertificate({
        eventId: registration.eventId,
        username: user.username,
        name: user.name,
        certificateId: makeCertificateId(registration.eventId),
        issuedAt: new Date().toISOString(),
      });
      showToast("Certificate collected!");
      reload();
      setViewing({ certificate, event: registration.event });
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  }

  return (
    <>
      <div className="dash-heading">
        <p className="eyebrow">STUDENT DASHBOARD</p>
        <h1>My certificates</h1>
        <p>Collect a certificate for every event you attended.</p>
      </div>

      <DataState
        loading={loading && !data}
        error={error}
        onRetry={reload}
        isEmpty={attended.length === 0}
        emptyTitle="No certificates yet"
        emptyText="Attend an event. After the club marks your attendance, the certificate appears here."
      >
        <div className="cert-grid">
          {attended.map((r) => {
            const certificate = certificateFor(r.eventId);
            return (
              <div className="cert-card" key={r.id}>
                <span className={certificate ? "status status-approved" : "status status-pending"}>
                  {certificate ? "Collected" : "Ready to collect"}
                </span>
                <h3>{r.event.title}</h3>
                <p>
                  {r.event.club ? r.event.club.name : ""} · {formatDate(r.event.date)}
                </p>
                {certificate ? (
                  <button className="nav-login" onClick={() => setViewing({ certificate, event: r.event })}>
                    View certificate
                  </button>
                ) : (
                  <button className="primary-button" onClick={() => collect(r)}>
                    Collect certificate
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </DataState>

      {viewing && (
        <Suspense fallback={null}>
          <CertificateView certificate={viewing.certificate} event={viewing.event} onClose={() => setViewing(null)} />
        </Suspense>
      )}
    </>
  );
}

export default Certificates;
