import { formatDate, formatTime } from "./dates";

export function makeTicketId() {
  return "CX-" + Date.now().toString(36).toUpperCase();
}

export function makeCertificateId(eventId) {
  return "CERT-" + eventId + "-" + Date.now().toString(36).toUpperCase();
}

export function ticketText(event, registration) {
  return [
    "CAMPUSX EVENT TICKET",
    `Ticket ID: ${registration.ticketId}`,
    `Event: ${event.title}`,
    `Date: ${formatDate(event.date)} ${formatTime(event.time)}`,
    `Venue: ${event.location}`,
    `Name: ${registration.name}`,
    `Email: ${registration.email}`,
  ].join("\n");
}

// The qrcode library is big, so we load it only when a ticket is shown
export async function createQrImage(text) {
  const QRCode = (await import("qrcode")).default;
  return QRCode.toDataURL(text, {
    width: 240,
    margin: 1,
    color: { dark: "#16161f", light: "#ffffff" },
  });
}
