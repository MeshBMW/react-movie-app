const ExploreFilters = ({
  genreId, genres, yearOptions, year, setGenreId, setYear, t
}) => {
  return (
    <div className="explore-filters flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1.5 text-xs font-semibold text-light-200">
          {t("explore.genre")}
          <select
            aria-label={t("explore.filterGenre")}
            value={genreId}
            onChange={(e) => setGenreId(e.target.value)}
            className="min-w-40"
          >
            <option value="">{t("explore.allGenres")}</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-light-200">
          {t("explore.year")}
          <select
            aria-label={t("explore.filterYear")}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="min-w-36"
          >
            <option value="">{t("explore.anyYear")}</option>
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
          {t("explore.clear")}
        </button>
      )}
    </div>
  )
}
export default ExploreFilters