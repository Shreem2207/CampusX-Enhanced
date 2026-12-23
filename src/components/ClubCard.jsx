import { memo } from "react";
import { Link } from "react-router-dom";
import { formatRating } from "../utils/stats";

// One club card. memo() means React skips re-drawing it
// when its props did not change (for example while the user types in search).
function ClubCard({ club }) {
  return (
    <div className="club-card">
      <Link to={`/clubs/${club.id}`} className="club-card-media">
        <img src={club.image} alt={club.name} loading="lazy" />
        <span className="club-card-badge">{club.badge}</span>
      </Link>

      <div className="club-card-body">
        <div className="club-card-category">{club.category.toUpperCase()}</div>
        <h3 className="club-card-name">
          <Link to={`/clubs/${club.id}`}>{club.name}</Link>
        </h3>
        <p className="club-card-desc">{club.description}</p>

        <div className="club-card-tags">
          {club.tags.slice(0, 4).map((tag) => (
            <span className="club-card-tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>

        <div className="club-card-stats">
          <span className="club-card-rating">
            ★ {formatRating(club.rating)} <span>({club.ratingCount})</span>
          </span>
          <span className="club-card-members">👥 {club.totalMembers} members</span>
        </div>

        <Link to={`/clubs/${club.id}`} className="club-card-btn link-button">
          View club
        </Link>
      </div>
    </div>
  );
}

export default memo(ClubCard);
