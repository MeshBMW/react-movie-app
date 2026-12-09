import { Link } from "react-router-dom";
import ExploreFilters from "./ExploreFilters.jsx";
import MediaCard from "./MediaCard.jsx";
import MovieCardSkeleton from "../utils/MovieCardSkeleton.jsx";
import { useLanguage } from "../context/language-context.js";

const ExploreMediaDetails = ({
    title, showFilters, errorMessage, isLoading, items, hasMore, sentinelRef, type,
    genreId, genres, yearOptions, year, setGenreId, setYear,
    keywordId, keywordName, clearKeyword
  }) => {
    const { t } = useLanguage();
    const categories = [
        { value: "trending", label: t("explore.forYou") },
        { value: "movie", label: t("nav.movies") },
        { value: "tv", label: t("nav.series") },
    ];

    return (
        <section className="explore-page">
            <div className="explore-header">
                <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
                        {t("explore.discover")}
                    </p>
                    <h1 className="!mx-0 !max-w-none !text-left !text-3xl sm:!text-4xl">
                        {title}
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-light-200">
                        {t("explore.description")}
                    </p>
                </div>
            </div>

            <nav aria-label={t("explore.categories")} className="mb-6 flex gap-2 overflow-x-auto pb-1">
                {categories.map((category) => (
                    <Link
                        key={category.value}
                        to={`/explore/${category.value}`}
                        aria-current={type === category.value ? "page" : undefined}
                        className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                            type === category.value
                                ? "border-amber-200/50 bg-amber-200/10 text-amber-100"
                                : "border-white/10 bg-white/3 text-light-200 hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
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
                    keywordId={keywordId}
                    keywordName={keywordName}
                    clearKeyword={clearKeyword}
                    t={t}
                />
            )}

            <div className="mb-4 flex min-h-6 items-center justify-between gap-3">
                {isLoading && items.length === 0 && (
                    <p className="text-xs text-light-200" role="status">{t("explore.loading")}</p>
                )}
                {errorMessage && <p role="alert" className="text-sm text-red-400">{errorMessage}</p>}
            </div>

            {!isLoading && items.length === 0 && !errorMessage ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center">
                    <p className="text-lg font-semibold text-white">{t("common.empty")}</p>
                    <p className="mt-2 text-sm text-light-200">
                        {t("common.tryFilters")}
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
                <p className="explore-end">{t("common.caughtUp")}</p>
            )}

            <div ref={sentinelRef} className="explore-sentinel" />
        </section>
    );
}
export default ExploreMediaDetails