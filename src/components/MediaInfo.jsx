import MediaHero from "./MediaHero.jsx";
import MediaRow from "./MediaRow.jsx";
import MediaDetailsList from "./MediaDetailsList.jsx";
import MovieActors from "./MovieActors.jsx";
import { useState } from "react";
import { useLanguage } from "../context/language-context.js";

const MediaInfo = ({
  mediaType, certification, movie, releaseYear, setShowTrailer, trailer, showTrailer,
  genres, actors, similarMovies, languages, countries, companies, directors, locale
}) => {
  const [shareMessage, setShareMessage] = useState("");
  const { t } = useLanguage();
  const displayTitle = movie.title ?? movie.name;

  const shareMedia = async () => {
    setShareMessage("");
    try {
      if (navigator.share) {
        await navigator.share({ title: displayTitle, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareMessage(t("detail.linkCopied"));
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setShareMessage(t("detail.shareUnavailable"));
      }
    }
  };

  return (
    <div className="movie-info">
      <MediaHero
        movie={movie}
        locale={locale}
        mediaType={mediaType}
        releaseYear={releaseYear}
        certification={certification}
        genres={genres}
        trailer={trailer}
        showTrailer={showTrailer}
        setShowTrailer={setShowTrailer}
      />

      <div className="movie-info-body">
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">{t("detail.overview")}</p>
              <p className="mt-3 max-w-4xl text-sm leading-7 text-gray-200 sm:text-base">
                {movie.overview || t("detail.noOverview")}
              </p>
              {directors.length > 0 && (
                <p className="mt-3 text-sm text-light-200">
                  {t("detail.directedBy")} <span className="text-white">{directors.join(", ")}</span>
                </p>
              )}
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={shareMedia}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:border-amber-200/50 hover:bg-white/10"
              >
                {t("detail.share")}
              </button>
              {shareMessage && (
                <p role="status" className="mt-2 max-w-52 text-right text-xs text-light-200">
                  {shareMessage}
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.85fr)]">
          {actors.length > 0 && <MovieActors actors={actors} />}
          <MediaDetailsList
            movie={movie}
            locale={locale}
            mediaType={mediaType}
            countries={countries}
            releaseYear={releaseYear}
            languages={languages}
            companies={companies}
          />
        </div>

        <MediaRow
          title={mediaType === "tv" ? t("detail.similarShows") : t("detail.moreLikeThis")}
          items={similarMovies}
          mediaType={mediaType}
        />
      </div>
    </div>
  )
}
export default MediaInfo