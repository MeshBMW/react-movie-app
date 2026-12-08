import { Link, useLocation } from "react-router-dom";
import { useCallback, useEffect } from "react";
import { useLanguage } from "../context/language-context.js";

export function Search({ searchTerm, setSearchTerm, isSearchMode, isSearching, errorMessage, searchResultsList }) {
  const closeSearch = useCallback(() => setSearchTerm(''), [setSearchTerm]);
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    if (!isSearchMode) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [closeSearch, isSearchMode]);

  return (
    <>
      {isSearchMode && <div className="search-overlay" onClick={closeSearch} />}

      <div className="search">
        <div className="search-input-wrapper">
          <img className="search-icon" src="/search.svg" alt="" />
          <input
            className="text-white outline-none"
            type="text"
            placeholder={t("search.placeholder")}
            aria-label={t("search.label")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={closeSearch}
              aria-label={t("search.clear")}
              className="absolute right-2 grid size-8 place-items-center rounded-full text-lg text-light-200 transition hover:bg-white/10 hover:text-white"
            >
              ×
            </button>
          )}
        </div>

        {isSearchMode && (
          <div className="search-dropdown">
            {isSearching ? (
              <p className="search-dropdown-msg flex items-center gap-2">
                <span className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-amber-300" />
                {t("search.searching")}
              </p>
            ) : errorMessage ? (
              <p className="search-dropdown-msg">{errorMessage}</p>
            ) : (
              <>
                <p className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-light-200">
                  <span>{t("search.results")}</span>
                  <span className="rounded-full bg-white/5 px-2 py-1 text-[10px]">
                    {searchResultsList.length}
                  </span>
                </p>
                <ul>
                  {searchResultsList.map((item) => {
                    const type = item.media_type ?? "movie";
                    const displayTitle = item.title ?? item.name;
                    const dateStr = item.release_date ?? item.first_air_date;

                    return (
                      <li key={`${type}-${item.id}`}>
                        <Link
                          to={`/${type}/${item.id}`}
                          onClick={closeSearch}
                          state={{ backgroundLocation: location }}
                        >
                          <img
                            src={item.poster_path
                              ? `https://image.tmdb.org/t/p/w92/${item.poster_path}`
                              : "/images/no-movie.png"
                            }
                            alt=""
                          />
                          <div className="min-w-0">
                            <p className="search-item-title">{displayTitle}</p>
                            <p className="search-item-meta">
                              <span>{type === "tv" ? t("detail.series") : t("home.film")}</span>
                              {dateStr && <span> · {dateStr.slice(0, 4)}</span>}
                              {item.vote_average > 0 && (
                                <span className="text-amber-300"> · ★ {item.vote_average.toFixed(1)}</span>
                              )}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </>
  )
}