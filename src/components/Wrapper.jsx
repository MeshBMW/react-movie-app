import { Search } from "./Search.jsx";
import MediaGrid from "./MediaGrid.jsx";
import TrendingMovies from "./TrendingMovies.jsx";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../context/language-context.js";

function Wrapper({
  searchTerm, setSearchTerm, isLoading, errorMessage, isSearchMode, isSearching,
  searchResultsList, trendingAll, popularTV, trendingSearches, horrorMovies, topRatedMovies
}) {
  const location = useLocation();
  const { t } = useLanguage();
  const featuredMedia = trendingAll[0];
  const featuredType = featuredMedia?.media_type ?? "movie";
  const featuredTitle = featuredMedia?.title ?? featuredMedia?.name;
  const featuredDate = featuredMedia?.release_date ?? featuredMedia?.first_air_date;

  return (
    <div className="wrapper">
      <header className="relative z-20 isolate overflow-visible rounded-3xl border border-white/10 bg-gradient-to-br from-[#171b27] via-[#11131d] to-[#090a10] px-5 py-8 shadow-2xl shadow-black/20 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div className="pointer-events-none hidden sm:block absolute right-0 top-0 -z-10 size-56 rounded-full bg-violet-500/15 blur-3xl sm:-right-20 sm:-top-32 sm:size-96" />
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-amber-300">
          {t("home.eyebrow")}
        </p>
        <h1 className="!mx-0 !max-w-3xl !text-left !text-4xl !leading-tight sm:!text-6xl">
          {t("home.title")} <span className="text-gradient">{t("home.titleAccent")}</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-light-200 sm:text-base">
          {t("home.description")}
        </p>
        <Search
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          isSearchMode={isSearchMode}
          isSearching={isSearching}
          errorMessage={isSearchMode ? errorMessage : ''}
          searchResultsList={searchResultsList}
        />
      </header>

      {featuredMedia && (
        <section className="relative isolate min-h-[22rem] overflow-hidden rounded-3xl border border-white/10 bg-[#10121a] sm:min-h-[28rem]">
          {featuredMedia.backdrop_path && (
            <picture>
            <source media="(max-width: 639px)" srcSet={`https://image.tmdb.org/t/p/w780/${featuredMedia.backdrop_path}`} />
            <img
              src={`https://image.tmdb.org/t/p/w1280/${featuredMedia.backdrop_path}`}
              srcSet={[
                `https://image.tmdb.org/t/p/w780/${featuredMedia.backdrop_path} 780w`,
                `https://image.tmdb.org/t/p/w1280/${featuredMedia.backdrop_path} 1280w`,
              ].join(", ")}
              sizes="(max-width: 640px) 100vw, 1280px"
              alt=""
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 -z-20 h-full w-full object-cover"
            />
            </picture>
          )}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#080910] via-[#080910]/80 to-[#080910]/10" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#080910]/90 via-transparent to-black/10" />
          <div className="flex min-h-[22rem] max-w-3xl flex-col justify-end p-6 sm:min-h-[28rem] sm:p-10 lg:p-12">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              <span className="size-2 rounded-full bg-amber-300" />
              {t("home.trendingToday")}
            </p>
            <h2 className="text-3xl font-bold leading-tight text-white sm:text-5xl">
              {featuredTitle}
            </h2>
            <p className="mt-3 text-sm text-gray-200 sm:text-base">
              {featuredDate ? featuredDate.slice(0, 4) : t("home.comingSoon")}
              {featuredMedia.vote_average > 0 && (
                <span className="ml-3 text-amber-300">
                  ★ {featuredMedia.vote_average.toFixed(1)}
                </span>
              )}
              <span className="ml-3 rounded-full border border-white/20 px-2.5 py-1 text-xs text-gray-100">
                {featuredType === "tv" ? t("detail.series") : t("home.film")}
              </span>
            </p>
            {featuredMedia.overview && (
              <p className="mt-4 line-clamp-3 max-w-2xl text-sm leading-6 text-gray-200 sm:text-base">
                {featuredMedia.overview}
              </p>
            )}
            <Link
              to={`/watch/${featuredType}/${featuredMedia.id}`}
              state={{ from: location }}
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#10121a] transition hover:bg-amber-200"
            >
              {t("home.exploreTitle")} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      )}

      <TrendingMovies trendingMovies={trendingSearches} />
      <MediaGrid
        title={t("home.trending")}
        items={trendingAll}
        exploreType="trending"
        isLoading={isLoading}
        errorMessage={isSearchMode ? '' : errorMessage}
      />
      <MediaGrid
        title={t("home.topRated")}
        items={topRatedMovies}
        mediaType="movie"
        exploreType="movie"
        isLoading={isLoading}
        errorMessage={isSearchMode ? '' : errorMessage}
      />
      <MediaGrid
        title={t("home.horror")}
        items={horrorMovies}
        mediaType="movie"
        exploreType="movie"
        exploreGenre="27"
        isLoading={isLoading}
        errorMessage={isSearchMode ? '' : errorMessage}
      />
      <MediaGrid
        title={t("home.popularTv")}
        items={popularTV}
        mediaType="tv"
        exploreType="tv"
        isLoading={isLoading}
        errorMessage={isSearchMode ? '' : errorMessage}
        cardLayout={"horizontal"}
      />
    </div>
  )
}
export default Wrapper