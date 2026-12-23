import StarRating from "./StarRating";
import { formatDate, todayText } from "../utils/dates";

// list of feedbacks. Newest first.
function ReviewList({ feedbacks }) {
  if (feedbacks.length === 0) {
    return <p className="field-note">No feedback yet.</p>;
  }

  const sorted = [...feedbacks].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="review-list">
      {sorted.map((item) => (
        <div className="review" key={item.id}>
          <div className="review-top">
            <b>{item.name}</b>
            <StarRating value={item.rating} />
          </div>
          <p>{item.comment}</p>
          <small>{formatDate(todayText(new Date(item.createdAt)))}</small>
        </div>
      ))}
    </div>
  );
}

export default ReviewList;
