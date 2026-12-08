import { formatMoney } from "../services/tmdb.js";
import { InfoRow } from "../utils/InfoRow.jsx";
import { useLanguage } from "../context/language-context.js";

const MediaDetailsList = ({ movie, mediaType, countries, releaseYear, languages, companies, locale }) => {
  const isTV = mediaType === 'tv';
  const { t } = useLanguage();
  const statusKey = {
    Released: "detail.statusReleased",
    "In Production": "detail.statusInProduction",
    "Post Production": "detail.statusPostProduction",
    Planned: "detail.statusPlanned",
    Rumored: "detail.statusRumored",
    Canceled: "detail.statusCanceled",
    Ended: "detail.statusEnded",
    "Returning Series": "detail.statusReturning"
  }[movie.status];
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">{t("detail.atGlance")}</p>
      <h2 className="mt-1 text-xl font-bold text-white">{t("detail.details")}</h2>
      <div className="mt-5 space-y-3">
        <InfoRow label={t("detail.status")}>{statusKey ? t(statusKey) : movie.status || t("common.na")}</InfoRow>
        <InfoRow label={isTV ? t("detail.firstAired") : t("detail.releaseDate")}>{releaseYear || t("common.na")}</InfoRow>
        <InfoRow label={t("detail.countries")}>{countries}</InfoRow>
        <InfoRow label={t("detail.language")}>{languages}</InfoRow>
        {isTV ? (
          <>
            <InfoRow label={t("detail.seasons")}>{movie.number_of_seasons ?? t("common.na")}</InfoRow>
            <InfoRow label={t("detail.episodes")}>{movie.number_of_episodes ?? t("common.na")}</InfoRow>
            <InfoRow label={t("detail.networks")}>{movie.networks?.map((n) => n.name).join(" · ") || t("common.na")}</InfoRow>
          </>
        ) : (
          <>
            <InfoRow label={t("detail.budget")}>{formatMoney(movie.budget, locale)}</InfoRow>
            <InfoRow label={t("detail.revenue")}>{formatMoney(movie.revenue, locale)}</InfoRow>
          </>
        )}
        {movie.tagline && <InfoRow label={t("detail.tagline")}>{movie.tagline}</InfoRow>}
        <InfoRow label={t("detail.production")}>{companies}</InfoRow>
      </div>
    </section>
  )
}
export default MediaDetailsList