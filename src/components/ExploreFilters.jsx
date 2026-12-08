const ExploreFilters = ({
  genreId, genres, yearOptions, year, setGenreId, setYear
}) => {
  return (
    <div className="explore-filters flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1.5 text-xs font-semibold text-light-200">
          Genre
          <select
            aria-label="Filter by genre"
            value={genreId}
            onChange={(e) => setGenreId(e.target.value)}
            className="min-w-40"
          >
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-light-200">
          Release year
          <select
            aria-label="Filter by release year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="min-w-36"
          >
            <option value="">Any year</option>
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>

      {(genreId || year) && (
        <button
          type="button"
          className="clear-filters-btn h-10"
          onClick={() => { setGenreId(""); setYear(""); }}
        >
          Clear filters
        </button>
      )}
    </div>
  )
}
export default ExploreFilters