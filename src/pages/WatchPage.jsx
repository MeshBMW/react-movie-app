import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../context/language-context.js";
import { getMediaVideos, getTrendingAll } from "../services/tmdb.js";

const TRAILERS_PER_BATCH = 8;

function getCandidates(results = []) {
  return results.filter(
    (item) => ["movie", "tv"].includes(item.media_type) && !item.adult
  );
}

function findTrailer(videos) {
  const youtubeTrailers = videos.filter(
    (video) => video.site === "YouTube" && video.type === "Trailer" && video.key
  );
  return youtubeTrailers.find((video) => video.official) ?? youtubeTrailers[0] ?? null;
}

async function loadTrailerBatch(candidates, locale) {
  const results = await Promise.all(candidates.map(async (media) => {
    try {
      let trailer = findTrailer(await getMediaVideos(media.media_type, media.id, locale));
      if (!trailer && locale !== "en-US") {
        trailer = findTrailer(await getMediaVideos(media.media_type, media.id, "en-US"));
      }
      return trailer ? { media, video: trailer } : null;
    } catch (error) {
      console.warn(`-[WatchPage]-Unable to fetch trailer for ${media.media_type} ${media.id}:`, error);
      return null;
    }
  }));
  return results.filter(Boolean);
}

function getTrailerKey(item) {
  return `${item.media.media_type}:${item.media.id}:${item.video.id}`;
}

function WatchPage() {
  const { locale, t } = useLanguage();
  const location = useLocation();
  const playerRef = useRef(null);
  const [retryCount, setRetryCount] = useState(0);
  const [feed, setFeed] = useState({
    locale: "",
    retryCount: 0,
    page: 1,
    candidates: [],
    candidateIndex: 0,
    totalPages: 1,
    trailers: [],
    exhausted: false,
    error: false,
  });
  const [activeTrailerKey, setActiveTrailerKey] = useState(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadInitialBatch = async () => {
      try {
        const trending = await getTrendingAll(1, locale);
        const candidates = getCandidates(trending.results);
        const batch = candidates.slice(0, TRAILERS_PER_BATCH);
        const trailers = await loadTrailerBatch(batch, locale);
        if (!active) return;

        const totalPages = trending.total_pages ?? 1;
        setFeed({
          locale,
          retryCount,
          page: 1,
          candidates,
          candidateIndex: batch.length,
          totalPages,
          trailers,
          exhausted: batch.length >= candidates.length && totalPages <= 1,
          error: false,
        });
      } catch (error) {
        console.error("-[WatchPage]-Unable to load trending trailers:", error);
        if (active) {
          setFeed({
            locale,
            retryCount,
            page: 1,
            candidates: [],
            candidateIndex: 0,
            totalPages: 1,
            trailers: [],
            exhausted: true,
            error: true,
          });
        }
      }
    };

    loadInitialBatch();
    return () => {
      active = false;
    };
  }, [locale, retryCount]);

  const isFeedCurrent = feed.locale === locale && feed.retryCount === retryCount;
  const isLoadingInitial = !isFeedCurrent;
  const activeTrailer = isFeedCurrent
    ? feed.trailers.find((item) => getTrailerKey(item) === activeTrailerKey) ?? feed.trailers[0]
    : null;
  const shouldAutoplay = activeTrailer && getTrailerKey(activeTrailer) === activeTrailerKey;
  const hasMore = isFeedCurrent && !feed.exhausted;

  const selectTrailer = (item) => {
    setActiveTrailerKey(getTrailerKey(item));
    window.requestAnimationFrame(() => {
      playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const loadMore = async () => {
    if (!isFeedCurrent || isLoadingMore || feed.exhausted) return;
    setIsLoadingMore(true);
    setLoadMoreError(false);

    try {
      let { candidates, page, candidateIndex, totalPages } = feed;
      if (candidateIndex >= candidates.length) {
        if (page >= totalPages) {
          setFeed((current) => ({ ...current, exhausted: true }));
          return;
        }
        page += 1;
        const trending = await getTrendingAll(page, locale);
        candidates = getCandidates(trending.results);
        totalPages = trending.total_pages ?? page;
        candidateIndex = 0;
      }

      const batch = candidates.slice(candidateIndex, candidateIndex + TRAILERS_PER_BATCH);
      const trailers = await loadTrailerBatch(batch, locale);
      const nextCandidateIndex = candidateIndex + batch.length;
      setFeed((current) => {
        if (current.locale !== locale) return current;
        return {
          ...current,
          page,
          candidates,
          candidateIndex: nextCandidateIndex,
          totalPages,
          trailers: [...current.trailers, ...trailers],
          exhausted: nextCandidateIndex >= candidates.length && page >= totalPages,
        };
      });
    } catch (error) {
      console.error("-[WatchPage]-Unable to load more trailers:", error);
      setLoadMoreError(true);
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <main className="min-h-screen bg-primary px-4 py-8 pb-24 text-white sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
          {t("watchPage.eyebrow")}
        </p>
        <h1 className="!mx-0 !max-w-none !text-left text-3xl font-bold sm:text-5xl">
          {t("watchPage.title")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-light-200 sm:text-base">
          {t("watchPage.description")}
        </p>

        {activeTrailer && (
          <section
            ref={playerRef}
            className="mt-8 scroll-mt-24 overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-black/30"
          >
            <div className="aspect-video w-full">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${activeTrailer.video.key}?rel=0${shouldAutoplay ? "&autoplay=1" : ""}`}
                title={t("watchPage.playerTitle", {
                  title: activeTrailer.media.title ?? activeTrailer.media.name,
                  name: activeTrailer.video.name,
                })}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-white/[0.03] p-4 sm:px-5">
              <div className="min-w-0">
                <h2 className="truncate font-bold">
                  {activeTrailer.media.title ?? activeTrailer.media.name}
                </h2>
                <p className="mt-1 truncate text-sm text-light-200">{activeTrailer.video.name}</p>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${activeTrailer.video.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-amber-200 underline underline-offset-4 hover:text-amber-100"
              >
                {t("watchPage.openOnYouTube")} ↗
              </a>
            </div>
          </section>
        )}

        {isLoadingInitial ? (
          <p className="mt-8 text-sm text-light-200" role="status">{t("watchPage.loadingTrailers")}</p>
        ) : feed.error ? (
          <div className="mt-8 rounded-xl border border-red-300/20 bg-red-300/5 p-5">
            <p className="text-sm text-red-200" role="alert">{t("watchPage.trailerLoadError")}</p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-3 text-sm font-semibold text-amber-200 underline underline-offset-4"
            >
              {t("watchPage.retry")}
            </button>
          </div>
        ) : feed.trailers.length > 0 ? (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold sm:text-2xl">{t("watchPage.trendingTrailers")}</h2>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {feed.trailers.map((item) => {
                const itemKey = getTrailerKey(item);
                const title = item.media.title ?? item.media.name;
                const image = item.media.backdrop_path
                  ? `https://image.tmdb.org/t/p/w780${item.media.backdrop_path}`
                  : item.media.poster_path
                    ? `https://image.tmdb.org/t/p/w500${item.media.poster_path}`
                    : "/images/no-movie.png";
                return (
                  <li
                    key={itemKey}
                    className={`overflow-hidden rounded-xl border transition ${
                      getTrailerKey(activeTrailer) === itemKey
                        ? "border-amber-200/60 bg-amber-200/5"
                        : "border-white/10 bg-white/[0.03] hover:border-white/25"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectTrailer(item)}
                      aria-pressed={getTrailerKey(activeTrailer) === itemKey}
                      aria-label={t("watchPage.playTrailerFor", { title })}
                      className="group block w-full text-left"
                    >
                      <div className="relative aspect-video bg-black">
                        <img
                          src={image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 grid place-items-center bg-black/20 text-3xl text-white transition group-hover:bg-black/40">
                          ▶
                        </span>
                      </div>
                      <span className="block p-3">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate font-semibold text-white">{title}</span>
                          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                            {item.media.media_type === "tv" ? t("detail.series") : t("detail.film")}
                          </span>
                        </span>
                        <span className="mt-1 block truncate text-sm text-light-200">{item.video.name}</span>
                      </span>
                    </button>
                    <Link
                      to={`/watch/${item.media.media_type}/${item.media.id}`}
                      state={{ from: location }}
                      className="block border-t border-white/10 px-3 py-2 text-xs font-semibold text-light-200 transition hover:text-white"
                    >
                      {t("watchPage.viewTitle")}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <p className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-light-200">
            {t(feed.exhausted ? "watchPage.noTrailers" : "watchPage.noHubTrailers")}
          </p>
        )}

        {loadMoreError && (
          <p className="mt-4 text-sm text-red-300" role="alert">{t("watchPage.trailerLoadError")}</p>
        )}
        {hasMore && (
          <button
            type="button"
            onClick={loadMore}
            disabled={isLoadingMore}
            className="mt-6 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-amber-200/50 hover:bg-white/10 disabled:cursor-wait disabled:opacity-60"
          >
            {isLoadingMore ? t("watchPage.loadingTrailers") : t("watchPage.loadMoreTrailers")}
          </button>
        )}
      </div>
    </main>
  );
}

export default WatchPage;
