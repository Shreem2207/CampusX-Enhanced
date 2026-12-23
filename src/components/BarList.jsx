// A simple bar chart made with plain HTML/CSS (no chart library needed)
function BarList({ items, max, suffix = "" }) {
  const biggest = max || Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="bar-list">
      {items.map((item) => (
        <div className="bar-row" key={item.label}>
          <span className="bar-label">{item.label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: Math.round((item.value / biggest) * 100) + "%" }}></div>
          </div>
          <span className="bar-value">
            {item.value}
            {suffix}
          </span>
        </div>
      ))}
    </div>
  );
}

export default BarList;
