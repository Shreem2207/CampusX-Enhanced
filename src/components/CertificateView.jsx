// The certificate popup. This file is lazy loaded, it is downloaded only
// when a student opens a certificate.
import { formatDate, todayText } from "../utils/dates";

function CertificateView({ certificate, event, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="certificate-wrap" onClick={(e) => e.stopPropagation()}>
        <div className="certificate-sheet" id="certificate">
          <p className="certificate-brand">CAMPUSX · CHITKARA UNIVERSITY</p>
          <h2>Certificate of Participation</h2>
          <p className="certificate-small">This is to certify that</p>
          <h3 className="certificate-name">{certificate.name}</h3>
          <p className="certificate-text">
            has successfully participated in <b>{event.title}</b> organised by{" "}
            <b>{event.club ? event.club.name : "CampusX"}</b> on {formatDate(event.date)} at {event.location}.
          </p>
          <div className="certificate-footer">
            <span>Certificate ID: {certificate.certificateId}</span>
            <span>Issued on {formatDate(todayText(new Date(certificate.issuedAt)))}</span>
          </div>
        </div>

        <div className="certificate-actions">
          <button className="primary-button" onClick={() => window.print()}>
            Print / Save as PDF
          </button>
          <button className="nav-login" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default CertificateView;
