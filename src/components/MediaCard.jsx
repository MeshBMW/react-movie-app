import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import useRipple from "../hooks/useRipple.js";
import { useFavoritesContext } from "../utils/favorites-context.js";
import { useLanguage } from "../context/language-context.js";

const MediaCard = ({ media, mediaType, layout = "poster" }) => {
  const { poster_path, backdrop_path, id } = media;
  const type = mediaType ?? media.media_type ?? 'movie';
  const isHorizontal = layout === "horizontal";

  const displayTitle = media.title ?? media.name;
  const dateStr = media.release_date ?? media.first_air_date;

  const location = useLocation();
  const { t } = useLanguage();

  const { isFavorite, toggleFavorite, isLoading, canManageWatchlist } = useFavoritesContext();
  const favourite = isFavorite(id, type);
  const handleClick = useRipple();
  const [favoriteError, setFavoriteError] = useState("");

  const handleFavoriteToggle = async () => {
    setFavoriteError("");
    try {
      await toggleFavorite(media, type);
    } catch (error) {
      console.error("-[MediaCard]-Error updating watchlist:", error);
      setFavoriteError(t("favorite.error"));
    }
  };

  const imageSrc = isHorizontal
    ? (backdrop_path ? `https://image.tmdb.org/t/p/w500/${backdrop_path}` : "/images/no-movie.png")
    : (poster_path ? `https://image.tmdb.org/t/p/w400/${poster_path}` : "/images/no-movie.png");

  return (
      <div className={isHorizontal ? "movie-card movie-card-horizontal" : "movie-card"} onClick={handleClick}>
        <Link to={`/${type}/${id}`} state={{backgroundLocation : location}}>
          <img
            src={imageSrc}
            alt={displayTitle}
            loading="lazy"
            decoding="async"
            className="transition-transform duration-300 hover:scale-[1.03]"
          />

          <div className="mt-3">
            <h3>{displayTitle}</h3>
            <div className="content">
              <p className="year">
                {dateStr ? dateStr.split("-")[0] : t("common.na")}
                <span>{type === "tv" ? t("detail.series") : t("home.film")}</span>
              </p>
          </div>
        </div>
    </Link>
        {media.vote_average > 0 && (
          <span className="absolute left-2 top-2 z-10 rounded-full border border-white/15 bg-black/70 px-2 py-1 text-[11px] font-bold text-white shadow backdrop-blur">
            <span className="text-amber-300">★</span> {media.vote_average.toFixed(1)}
          </span>
        )}
        <button
            type="button"
            disabled={isLoading || !canManageWatchlist}
            title={!canManageWatchlist ? t("verification.requiredForWatchlist") : undefined}
            className="absolute right-1.5 top-1.5 z-10 grid size-7 place-items-center rounded-full border border-white/15 bg-black/70 text-base text-white shadow backdrop-blur transition hover:scale-105 hover:bg-black/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 sm:right-2 sm:top-2 sm:size-9 sm:text-xl"
            onClick={handleFavoriteToggle}
            aria-label={favourite ? t("favorite.remove") : t("favorite.add")}
            aria-pressed={favourite}
        >{favourite ? "♥" : "♡"}</button>
        {favoriteError && (
          <span role="alert" className="absolute right-1.5 top-10 z-20 rounded bg-black/90 px-2 py-1 text-xs text-red-200">
            {favoriteError}
          </span>
        )}
      </div>
  );
};
export default MediaCard;