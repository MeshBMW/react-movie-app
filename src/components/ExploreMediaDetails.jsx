import { Link } from "react-router-dom";
import ExploreFilters from "./ExploreFilters.jsx";
import MediaCard from "./MediaCard.jsx";
import MovieCardSkeleton from "../utils/MovieCardSkeleton.jsx";

const ExploreMediaDetails = ({
    title, showFilters, errorMessage, isLoading, items, hasMore, sentinelRef, type,
    genreId, genres, yearOptions, year, setGenreId, setYear
  }) => {
    const categories = [
        { value: "trending", label: "For you" },
        { value: "movie", label: "Movies" },
        { value: "tv", label: "Series" },
    ];

    return (
        <section className="explore-page">
            <div className="explore-header">
                <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
                        Discover
                    </p>
                    <h1 className="!mx-0 !max-w-none !text-left !text-3xl sm:!text-4xl">
                        {title}
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-light-200">
                        Find your next favorite across films and series.
                    </p>
                </div>
            </div>

            <nav aria-label="Browse categories" className="mb-6 flex gap-2 overflow-x-auto pb-1">
                {categories.map((category) => (
                    <Link
                        key={category.value}
                        to={`/explore/${category.value}`}
                        aria-current={type === category.value ? "page" : undefined}
                        className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                            type === category.value
                                ? "border-amber-200/50 bg-amber-200/10 text-amber-100"
                                : "border-white/10 bg-white/[0.03] text-light-200 hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                        }`}
                    >
                        {category.label}
                    </Link>
                ))}
            </nav>

            {showFilters && (
                <ExploreFilters
                    genreId={genreId}
                    genres={genres}
                    yearOptions={yearOptions}
                    year={year}
                    setGenreId={setGenreId}
                    setYear={setYear}
                />
            )}

            <div className="mb-4 flex min-h-6 items-center justify-between gap-3">
                <p className="text-xs text-light-200" aria-live="polite">
                    {isLoading && items.length === 0
                        ? "Loading titles…"
                        : `${items.length} ${items.length === 1 ? "title" : "titles"} loaded`}
                </p>
                {errorMessage && <p role="alert" className="text-sm text-red-400">{errorMessage}</p>}
            </div>

            {!isLoading && items.length === 0 && !errorMessage ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center">
                    <p className="text-lg font-semibold text-white">Nothing to show yet</p>
                    <p className="mt-2 text-sm text-light-200">
                        Try a different genre or year, or clear your filters.
                    </p>
                </div>
            ) : (
                <ul className="explore-grid">
                    {items.map((item) => (
                        <MediaCard
                            key={`${item.id}-${item.media_type ?? type}`}
                            media={item}
                            mediaType={type === "trending" ? undefined : type}
                        />
                    ))}
                    {isLoading && Array.from({ length: 12 }).map((_, i) => <MovieCardSkeleton key={`skeleton-${i}`} />)}
                </ul>
            )}

            {!hasMore && items.length > 0 && (
                <p className="explore-end">You’re all caught up.</p>
            )}

            <div ref={sentinelRef} className="explore-sentinel" />
        </section>
    );
}
export default ExploreMediaDetails