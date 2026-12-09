import { Link } from "react-router-dom";
import { useLanguage } from "../context/language-context.js";

function AppFooter() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#080910] text-light-200">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="max-w-md">
            <Link to="/" className="font-bold tracking-wide text-white">
              {t("nav.brand")}
            </Link>
            <p className="mt-2 text-sm leading-6">{t("footer.description")}</p>
          </div>

          <nav aria-label={t("footer.navigation")} className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
            <Link to="/explore/trending" className="transition hover:text-white">{t("nav.discover")}</Link>
            <Link to="/explore/movie" className="transition hover:text-white">{t("nav.movies")}</Link>
            <Link to="/explore/tv" className="transition hover:text-white">{t("nav.series")}</Link>
            <Link to="/watch" className="transition hover:text-white">{t("nav.watch")}</Link>
          </nav>
        </div>

        <div className="mt-7 space-y-2 border-t border-white/10 pt-5 text-xs leading-5">
          <p>© {year} {t("nav.brand")}</p>
          <p>
            {t("where.attribution")}{" "}
            <a
              href="https://www.justwatch.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              JustWatch
            </a>.
          </p>
          <p>
            {t("where.tmdbAttribution")}{" "}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              TMDB
            </a>.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default AppFooter;
