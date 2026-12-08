import { formatMoney } from "../services/tmdb.js";
import { InfoRow } from "../utils/InfoRow.jsx";

const MediaDetailsList = ({ movie, mediaType, countries, releaseYear, languages, companies }) => {
  const isTV = mediaType === 'tv';
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">At a glance</p>
      <h2 className="mt-1 text-xl font-bold text-white">Details</h2>
      <div className="mt-5 space-y-3">
        <InfoRow label="Status">{movie.status || "N/A"}</InfoRow>
        <InfoRow label={isTV ? "First aired" : "Release date"}>{releaseYear || "N/A"}</InfoRow>
        <InfoRow label="Countries">{countries}</InfoRow>
        <InfoRow label="Language">{languages}</InfoRow>
        {isTV ? (
          <>
            <InfoRow label="Seasons">{movie.number_of_seasons ?? "N/A"}</InfoRow>
            <InfoRow label="Episodes">{movie.number_of_episodes ?? "N/A"}</InfoRow>
            <InfoRow label="Networks">{movie.networks?.map((n) => n.name).join(" · ") || "N/A"}</InfoRow>
          </>
        ) : (
          <>
            <InfoRow label="Budget">{formatMoney(movie.budget)}</InfoRow>
            <InfoRow label="Revenue">{formatMoney(movie.revenue)}</InfoRow>
          </>
        )}
        {movie.tagline && <InfoRow label="Tagline">{movie.tagline}</InfoRow>}
        <InfoRow label="Production">{companies}</InfoRow>
      </div>
    </section>
  )
}
export default MediaDetailsList