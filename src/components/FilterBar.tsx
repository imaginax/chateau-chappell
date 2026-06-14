const filters = [
  "All",
  "Quick & Easy",
  "Healthy",
  "Vegetarian",
  "Dinner",
  "Weekend",
  "Family",
];

export function FilterBar() {
  return (
    <div className="filter-bar">
      {filters.map((filter) => (
        <button
          key={filter}
          className={`filter-btn ${filter === "All" ? "active" : ""}`}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}
