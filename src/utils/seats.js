// everything about seats of an event

export function seatsLeft(totalSeats, registered) {
  return Math.max(0, totalSeats - registered);
}

// how much of the event is filled, 0 to 100
export function seatPercent(totalSeats, registered) {
  if (totalSeats <= 0) return 0;
  return Math.min(100, Math.round((registered / totalSeats) * 100));
}

// "full", "low" (only a few seats) or "ok"
export function seatLevel(totalSeats, registered) {
  const left = seatsLeft(totalSeats, registered);
  if (left === 0) return "full";
  if (left <= 5 || left / totalSeats <= 0.15) return "low";
  return "ok";
}
