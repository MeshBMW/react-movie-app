import { Link } from "react-router-dom";
import { useLanguage } from "../context/language-context.js";

const MovieActors = ({ actors }) => {
  const { t } = useLanguage();
  return (
    <section className="movie-actors min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">{t("detail.castEyebrow")}</p>
          <h2 className="mt-1 text-xl font-bold text-white">{t("detail.cast")}</h2>
        </div>
        <span className="text-xs text-light-200">{actors.length} {t("detail.people")}</span>
      </div>
      <ul className="flex gap-3 overflow-x-auto pb-2">
        {actors.map((actor) => (
          <li key={actor.credit_id ?? actor.id} className="w-28 shrink-0 sm:w-32">
            <Link
              to={`/person/${actor.id}`}
              className="block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
              aria-label={t("person.viewProfile", { name: actor.name })}
            >
              <img
                src={actor?.profile_path
                    ? `https://image.tmdb.org/t/p/w185/${actor.profile_path}`
                    : "/images/no-image.jpg"
                }
                alt=""
                loading="lazy"
                decoding="async"
                className="aspect-[3/4] w-full rounded-xl border border-white/10 object-cover transition-transform duration-300 hover:scale-[1.02]"
              />
              <p className="mt-2 truncate text-sm font-semibold text-white">{actor.name}</p>
            </Link>
            <p className="truncate text-xs text-light-200">{actor.character || actor.job || t("detail.cast")}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
export default MovieActors