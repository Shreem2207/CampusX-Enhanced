import { seatsLeft, seatPercent, seatLevel } from "../utils/seats";

// "30 of 40 registered" + a bar + "10 seats left"
function SeatMeter({ seats, registered }) {
  const left = seatsLeft(seats, registered);
  const percent = seatPercent(seats, registered);
  const level = seatLevel(seats, registered);

  return (
    <div className="seat-meter">
      <div className="seat-meter-top">
        <span>
          <b>{registered}</b> of {seats} registered
        </span>
        <span className={`seat-pill seat-${level}`}>
          {level === "full" ? "Event full" : `${left} seats left`}
        </span>
      </div>
      <div className="seat-bar">
        <div className={`seat-fill seat-fill-${level}`} style={{ width: percent + "%" }}></div>
      </div>
    </div>
  );
}

export default SeatMeter;
