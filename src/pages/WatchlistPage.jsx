import { Link } from "react-router-dom";
import {useState} from "react";
import MediaCard from "../components/MediaCard.jsx";
import { useFavoritesContext } from "../utils/favorites-context.js";
import { useLanguage } from "../context/language-context.js";

function WatchlistPage() {
    const { favorites, isLoading, error } = useFavoritesContext();
    const { t } = useLanguage();

    const [filter, setFilter] = useState("all");

    const getMediaType = (media) =>
        media.media_type ?? (media.title ? "movie" : "tv");

    const visibleFavorites = favorites.filter(
        (media) => filter === "all" || getMediaType(media) === filter
    );

    return (
        <main className="min-h-screen bg-primary px-4 py-8 text-white sm:px-8 lg:px-16">
            <div className="mx-auto max-w-7xl">
            <header className="mb-8">
                <Link to="/" className="text-light-200 hover:text-white">
                    ← {t("nav.home")}
                </Link>
                <h1 className="mx-0! max-w-none! text-left! mt-4 text-3xl font-bold sm:text-4xl">
                    {t("watchlist.title")}
                </h1>
                <p className="mt-2 text-light-200">
                    {favorites.length} {favorites.length === 1 ? t("common.title") : t("common.titles")} {t("watchlist.saved")}
                </p>
                    <div className="mb-6 flex gap-2">
                        {[
                            ["all", t("watchlist.all")],
                            ["movie", t("watchlist.movies")],
                            ["tv", t("watchlist.tv")],
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setFilter(value)}
                                aria-pressed={filter === value}
                                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                                    filter === value
                                        ? "border-violet-400 bg-violet-500/20 text-white"
                                        : "border-white/10 bg-white/5 text-light-200 hover:border-white/25 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
            </header>

            {error ? (
                <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-red-100">
                    {t("common.error")}
                </p>
            ) : isLoading ? (
                <p className="text-light-200" role="status">{t("watchlist.loading")}</p>
            ) : favorites.length === 0 ? (
                <section className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
                    <h2>{t("watchlist.empty")}</h2>
                    <p className="mt-2 text-light-200">
                        {t("watchlist.emptyHelp")}
                    </p>
                    <Link
                        to="/"
                        className="mt-5 inline-block rounded-lg bg-blue-950 px-4 py-2 text-white hover:bg-blue-900"
                    >
                        {t("watchlist.browse")}
                    </Link>
                </section>
            ) : (
                <ul className="grid grid-cols-2 gap-4 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                    {visibleFavorites.map((media) => (
                        <li key={`${media.media_type ?? (media.title ? "movie" : "tv")}-${media.id}`}>
                            <MediaCard
                                media={media}
                                mediaType={media.media_type ?? (media.title ? "movie" : "tv")}
                            />
                        </li>
                    ))}
                </ul>
            )}
            </div>
        </main>
    );
}

export default WatchlistPage;