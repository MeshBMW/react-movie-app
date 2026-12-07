import { Link, useLocation } from "react-router-dom";
import useRipple from "../hooks/useRipple.js";
import { useFavoritesContext } from "../utils/favorites-context.js";

const MediaCard = ({ media, mediaType, layout = "poster" }) => {
  const { poster_path, backdrop_path, id } = media;
  const type = mediaType ?? media.media_type ?? 'movie';
  const isHorizontal = layout === "horizontal";

  const displayTitle = media.title ?? media.name;
  const dateStr = media.release_date ?? media.first_air_date;

  const location = useLocation();

  const { isFavorite, toggleFavorite } = useFavoritesContext();
  const favourite = isFavorite(id, type);
  const handleClick = useRipple();

  const imageSrc = isHorizontal
    ? (backdrop_path ? `https://image.tmdb.org/t/p/w500/${backdrop_path}` : "/images/no-movie.png")
    : (poster_path ? `https://image.tmdb.org/t/p/w400/${poster_path}` : "/images/no-movie.png");

  return (
      <div className={isHorizontal ? "movie-card movie-card-horizontal" : "movie-card"} onClick={handleClick}>
        <Link to={`/${type}/${id}`} state={{backgroundLocation : location}}>
          <img src={imageSrc} alt={displayTitle} />

          <div className="mt-3">
            <h3>{displayTitle}</h3>
            <div className="content">
              <p className="year">
                {dateStr ? dateStr.split("-")[0] : "N/A"}
                {type === 'tv' && <span>TV</span>}
              </p>
          </div>
        </div>
    </Link>
        <button
            className="absolute right-2 top-2 z-10 rounded-full bg-black/60 px-2 py-0.5 text-xl text-white"
            onClick={() => toggleFavorite(media, mediaType)}
            aria-label={favourite ? "Remove from favorites" : "Add to favorites"}
        >{favourite ? "♥" : "♡"}</button>
      </div>
  );
};
export default MediaCard;