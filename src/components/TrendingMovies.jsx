import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../context/language-context.js";

const TrendingMovies = ({ trendingMovies }) => {
  const location = useLocation();
  const backgroundLocation = location.state?.backgroundLocation ?? location;
  const { t } = useLanguage();

  return (
    <>
      {trendingMovies.length > 0 ? (
        <section className="trending">
          <h2>{t("trending.title")}</h2>
          <ul>
            {trendingMovies.map((movie, i) => (
              <li key={movie.$id}>
                <p className="trending-rank">{i + 1}</p>
                <Link to={`/${movie.media_type || "movie"}/${movie.movie_id}`}
                   state={{ backgroundLocation }}
                >
                  <img
                    src={movie.poster_url}
                    alt={movie.searchTerm || t("trending.fallbackAlt")}
                    loading="lazy"
                    decoding="async"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
          <p className='text-white text-sm'>{t("trending.empty")}</p>
      )}
    </>
  )
}
export default TrendingMovies