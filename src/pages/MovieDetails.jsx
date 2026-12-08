import { useEffect, useState } from "react";
import Spinner from "../components/Spinner.jsx";
import { useParams, useNavigate } from "react-router-dom";
import { getMediaById, getTrailer, getCertification, getTVCertification } from "../services/tmdb.js";
import MediaInfo from "../components/MediaInfo.jsx";
import { useLanguage } from "../context/language-context.js";

function MovieDetails({ mediaType: mediaTypeProp, mediaId: mediaIdProp, isModal = false}) {
  const params = useParams();
  const mediaType = mediaTypeProp ?? params.mediaType ?? 'movie';
  const mediaId = mediaIdProp ?? params.id;

  const navigate = useNavigate();
  const { locale, t } = useLanguage();
  const closeModal = () => navigate(-1);

  const [movie, setMovie] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);

  const trailer = movie ? getTrailer(movie.videos) : null;
  const certification = movie
    ? (mediaType === 'tv' ? getTVCertification(movie.content_ratings) : getCertification(movie.release_dates))
    : null;

  useEffect(() => {
    let cancelled = false;
    if (!mediaId) return;

    const fetchMovie = async () => {
      setIsLoading(true);
      setErrorMessage("");
      setMovie(null);
      setShowTrailer(false);
      try {
        const movieData = await getMediaById(mediaType, mediaId, locale);
        if (!cancelled) { setMovie(movieData) }
      } catch (error) {
        if (!cancelled) {
          console.log(`-[MovieDetails]-Error fetching ${mediaType} details: ${error}`);
          setErrorMessage(t("detail.error"));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchMovie();
    return () => { cancelled = true;};
  }, [mediaType, mediaId, locale, t])

  useEffect(() => {
    if (!isModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        navigate(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModal, navigate]);

  const displayTitle = movie?.title ?? movie?.name ?? t("nav.brand");
  const releaseYear = movie?.release_date ?? movie?.first_air_date;
  const genres = movie?.genres || [];
  const actors = movie?.credits?.cast?.slice(0, 9) || [];
  const languages =
    movie?.spoken_languages?.map((l) => locale === "ru-RU" ? (l.name || l.english_name) : l.english_name).join(" · ") ||
    movie?.original_language?.toUpperCase() || t("common.na");
  const countries = movie?.production_countries?.map((c) => c.name).join(" · ")
    || movie?.origin_country?.join(" · ") || t("common.na");
  const companies = movie?.production_companies?.map((c) => c.name).join(" · ") || t("common.na");
  const similarMovies = movie?.similar?.results?.slice(0, 10) || [];
  const directors = movie?.credits?.crew?.filter((c) => c.job === "Director").map((d) => d.name) || [];

  const content = isLoading ? (
      <section className="mt-10 absolute inset-0 flex-c-c">
        <div className="mt-6"><Spinner /></div>
      </section>
  ) : errorMessage ? (
      <section className="mt-10 space-y-6">
        <p className="text-red-500">{errorMessage}</p>
      </section>
  ) : !movie ? null : (
      <section className="space-y-6 max-w-340 mx-auto xs:w-full">
        <title>{displayTitle || t("nav.brand")}</title>
        <MediaInfo
            mediaType={mediaType}
            releaseYear={releaseYear}
            movie={movie}
            genres={genres}
            actors={actors}
            languages={languages}
            countries={countries}
            companies={companies}
            certification={certification}
            setShowTrailer={setShowTrailer}
            trailer={trailer}
            showTrailer={showTrailer}
            similarMovies={similarMovies}
            directors={directors}
            locale={locale}
        />
      </section>
  );

  if (!isModal) return content;

  return (
      <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
      >
        <div className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/20 bg-primary"
             role="dialog"
             aria-modal="true"
             aria-label={t("detail.details")}
        >
          <button
              type="button"
              className="absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-full bg-primary/80 text-2xl text-white hover:bg-primary"
              onClick={closeModal}
              aria-label={t("detail.close")}
          >
            ×
          </button>
          {content}
        </div>
      </div>
  );
}
export default MovieDetails;