import { formatRuntime } from "../services/tmdb.js";
import { useState } from "react";
import { useFavoritesContext } from "../utils/favorites-context.js";
import { useLanguage } from "../context/language-context.js";

const MediaHero = ({ movie, mediaType, releaseYear, certification, genres,
  trailer, showTrailer, setShowTrailer, locale
}) => {
  const displayTitle = movie.title ?? movie.name;
  const { t } = useLanguage();
  const runtimeMinutes = mediaType === 'tv' ? movie.episode_run_time?.[0] : movie.runtime;
  const genreNames = genres.map((g) => g.name).join(", ");

  const { isFavorite, toggleFavorite, isLoading, canManageWatchlist } = useFavoritesContext();
  const favourite = isFavorite(movie.id, mediaType);
  const [favoriteError, setFavoriteError] = useState("");

  const handleFavoriteToggle = async () => {
    setFavoriteError("");
    try {
      await toggleFavorite(movie, mediaType);
    } catch (error) {
      console.error("-[MediaHero]-Error updating watchlist:", error);
      setFavoriteError(t("favorite.error"));
    }
  };

  return (
    <div className="movie-hero">
      {showTrailer && trailer ? (
        <iframe
          className="movie-hero-media"
          src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1`}
          title={trailer.name}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : movie.backdrop_path ? (
        <img
          className="movie-hero-media"
          src={`https://image.tmdb.org/t/p/original/${movie.backdrop_path}`}
          alt={t("detail.backdropAlt", { title: displayTitle })}
        />
      ) : null}

      {!showTrailer && <div className="movie-hero-overlay" />}

      {!showTrailer && trailer && (
        <button
          type="button"
          onClick={() => setShowTrailer(true)}
          className="absolute left-1/2 top-[42%] z-10 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-black/35 text-2xl text-white shadow-xl backdrop-blur transition hover:scale-105 hover:bg-black/60 sm:size-20"
          aria-label={t("detail.playTrailer", { title: displayTitle })}
        >
          <span aria-hidden="true" className="ml-1">▶</span>
        </button>
      )}

      {showTrailer && (
        <button
          type="button"
          onClick={() => setShowTrailer(false)}
          className="close-trailer-btn-hero"
          aria-label={t("detail.closeTrailer")}
        >
          ✕
        </button>
      )}

      {!showTrailer && (
        <div className="movie-hero-content">
          <div className="flex items-end gap-4 sm:gap-6">
            {movie.poster_path && (
              <img
                src={`https://image.tmdb.org/t/p/w342/${movie.poster_path}`}
                alt={t("detail.posterAlt", { title: displayTitle })}
                className="hidden aspect-[2/3] w-28 shrink-0 rounded-xl border border-white/15 object-cover shadow-2xl sm:block md:w-36"
              />
            )}
            <div className="min-w-0">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
                {mediaType === "tv" ? t("detail.series") : t("detail.film")}
              </p>
              <h1>{displayTitle}</h1>
              <p className="movie-hero-meta">
                {certification && <span className="cert-badge">{certification}</span>}
                {releaseYear && <span>{releaseYear.split("-")[0]}</span>}
                {runtimeMinutes ? <span>{formatRuntime(runtimeMinutes, locale)}</span> : null}
                {genreNames && <span>{genreNames}</span>}
              </p>
              <div className="movie-hero-rating">
                <span className="text-amber-300">★</span>
                <span>{movie.vote_average ? movie.vote_average.toFixed(1) : t("common.na")}/10</span>
                <span className="text-sm text-gray-300">
                  ({movie.vote_count && movie.vote_count > 999 ? `${Math.round(movie.vote_count / 1000)}K` : `${movie.vote_count}` || t("common.na")})
                </span>
              </div>
              <div className="movie-hero-actions">
                {trailer && (
                  <button
                    type="button"
                    onClick={() => setShowTrailer(true)}
                    className="show-trailer-btn-hero"
                  >
                    ▶ {t("detail.watchTrailer")}
                  </button>
                )}
                <button
                  type="button"
                  disabled={isLoading || !canManageWatchlist}
                  title={!canManageWatchlist ? t("verification.requiredForWatchlist") : undefined}
                  onClick={handleFavoriteToggle}
                  className="watchlist-btn-hero"
                  aria-label={favourite ? t("favorite.removeList") : t("favorite.addList")}
                  aria-pressed={favourite}
                >
                  {favourite ? t("favorite.inList") : t("favorite.addMyList")}
                </button>
              </div>
              {favoriteError && <p role="alert" className="mt-2 text-sm text-red-200">{favoriteError}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export default MediaHero