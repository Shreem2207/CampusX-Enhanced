// Shows stars. If onChange is given the stars can be clicked (input mode).
function StarRating({ value = 0, onChange }) {
  const numbers = [1, 2, 3, 4, 5];

  return (
    <span className={"stars" + (onChange ? " stars-input" : "")} aria-label={`Rating ${value} out of 5`}>
      {numbers.map((n) =>
        onChange ? (
          <button
            type="button"
            key={n}
            className={n <= value ? "star on" : "star"}
            onClick={() => onChange(n)}
            aria-label={`${n} star`}
          >
            ★
          </button>
        ) : (
          <span key={n} className={n <= Math.round(value) ? "star on" : "star"}>
            ★
          </span>
        )
      )}
    </span>
  );
}

export default StarRating;
