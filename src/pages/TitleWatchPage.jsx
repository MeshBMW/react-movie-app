import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import MediaCard from "../components/MediaCard.jsx";
import MediaDetailsList from "../components/MediaDetailsList.jsx";
import MovieActors from "../components/MovieActors.jsx";
import WhereToWatch from "../components/WhereToWatch.jsx";
import { useLanguage } from "../context/language-context.js";
import {
  getCollectionById,
  getCertification,
  getSeasonByNumber,
  getTrailer,
  getTVCertification,
  getWatchPageMedia,
} from "../services/tmdb.js";

const GALLERY_TABS = ["videos", "backdrops", "posters"];
const EPISODES_PER_PAGE = 5;

function getTitle(media) {
  return media?.title ?? media?.name ?? "";
}

function getReleaseDate(media) {
  return media?.release_date ?? media?.first_air_date ?? "";
}

function TitleWatchPage() {
  const { mediaType, mediaId } = useParams();
  const { locale, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [detailResult, setDetailResult] = useState(null);
  const [activeTab, setActiveTab] = useState("videos");
  const [activeVideoKey, setActiveVideoKey] = useState(null);
  const [collectionResult, setCollectionResult] = useState(null);
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState(null);
  const [seasonResult, setSeasonResult] = useState(null);
  const [episodeLimit, setEpisodeLimit] = useState({ requestKey: "", count: EPISODES_PER_PAGE });
  const [shareMessage, setShareMessage] = useState("");
  const playerRef = useRef(null);

  const detailRequestKey = `${mediaType}:${mediaId}:${locale}`;
  const isDetailCurrent = detailResult?.requestKey === detailRequestKey;
  const media = isDetailCurrent && !detailResult.error ? detailResult.media : null;
  const isLoading = !isDetailCurrent;
  const hasDetailError = isDetailCurrent && detailResult.error;

  useEffect(() => {
    let active = true;

    getWatchPageMedia(mediaType, mediaId, locale)
      .then((result) => {
        if (active) setDetailResult({ requestKey: detailRequestKey, media: result });
      })
      .catch((error) => {
        console.error("-[TitleWatchPage]-Unable to load title:", error);
        if (active) setDetailResult({ requestKey: detailRequestKey, error: true });
      });

    return () => {
      active = false;
    };
  }, [mediaType, mediaId, locale, detailRequestKey]);

  const videos = useMemo(
    () => (media?.videos?.results ?? []).filter(
      (video) => video.site === "YouTube" && video.key
    ),
    [media]
  );
  const preferredTrailer = getTrailer(media?.videos);
  const activeVideo = videos.find((video) => video.key === activeVideoKey)
    ?? preferredTrailer
    ?? videos[0];
  const images = media?.images;
  const imageItems = activeTab === "backdrops" ? images?.backdrops : images?.posters;
  const visibleImages = imageItems?.slice(0, 24) ?? [];
  const rawKeywords = mediaType === "tv" ? media?.keywords?.results : media?.keywords?.keywords;
  const keywords = rawKeywords ?? [];
  const recommendations = media?.recommendations?.results?.length
    ? media.recommendations.results
    : media?.similar?.results ?? [];
  const collectionId = mediaType === "movie" ? media?.belongs_to_collection?.id : null;
  const collectionRequestKey = `${collectionId ?? ""}:${locale}`;
  const isCollectionCurrent = collectionResult?.requestKey === collectionRequestKey;
  const collection = isCollectionCurrent && !collectionResult.error
    ? collectionResult.collection
    : null;

  useEffect(() => {
    if (!collectionId) return undefined;
    let active = true;

    getCollectionById(collectionId, locale)
      .then((result) => {
        if (active) {
          setCollectionResult({ requestKey: collectionRequestKey, collection: result });
        }
      })
      .catch((error) => {
        console.error("-[TitleWatchPage]-Unable to load collection:", error);
        if (active) setCollectionResult({ requestKey: collectionRequestKey, error: true });
      });

    return () => {
      active = false;
    };
  }, [collectionId, locale, collectionRequestKey]);

  const orderedCollection = useMemo(() => {
    if (!collection || !media) return [];
    const parts = new Map(
      (collection.parts ?? [])
        .filter((part) => !part.adult)
        .map((part) => [part.id, part])
    );
    parts.set(media.id, { ...media, ...parts.get(media.id) });

    return [...parts.values()].sort((a, b) => {
      const dateA = getReleaseDate(a) || "9999";
      const dateB = getReleaseDate(b) || "9999";
      return dateA.localeCompare(dateB) || getTitle(a).localeCompare(getTitle(b));
    });
  }, [collection, media]);

  const seasons = mediaType === "tv" ? media?.seasons ?? [] : [];
  const firstSeason = seasons.find((season) => season.season_number > 0) ?? seasons[0];
  const selectedSeason = seasons.find(
    (season) => season.season_number === selectedSeasonNumber
  ) ?? firstSeason;
  const seasonNumber = selectedSeason?.season_number;
  const seasonRequestKey = `${mediaId}:${seasonNumber ?? ""}:${locale}`;
  const isSeasonCurrent = seasonResult?.requestKey === seasonRequestKey;
  const seasonData = isSeasonCurrent && !seasonResult.error ? seasonResult.season : null;
  const episodeCount = episodeLimit.requestKey === seasonRequestKey
    ? episodeLimit.count
    : EPISODES_PER_PAGE;
  const sortedEpisodes = seasonData?.episodes
    ? [...seasonData.episodes].sort((a, b) => a.episode_number - b.episode_number)
    : [];
  const visibleEpisodes = sortedEpisodes.slice(0, episodeCount);

  useEffect(() => {
    if (mediaType !== "tv" || seasonNumber == null) return undefined;
    let active = true;

    getSeasonByNumber(mediaId, seasonNumber, locale)
      .then((result) => {
        if (active) setSeasonResult({ requestKey: seasonRequestKey, season: result });
      })
      .catch((error) => {
        console.error("-[TitleWatchPage]-Unable to load season:", error);
        if (active) setSeasonResult({ requestKey: seasonRequestKey, error: true });
      });

    return () => {
      active = false;
    };
  }, [mediaType, mediaId, seasonNumber, locale, seasonRequestKey]);

  const handleBack = () => {
    const from = location.state?.from;
    if (!from?.pathname) {
      navigate("/");
      return;
    }

    navigate(
      { pathname: from.pathname, search: from.search, hash: from.hash },
      { state: from.state }
    );
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-primary px-4 py-10 pb-24 text-white sm:px-8">
        <p className="mx-auto max-w-7xl text-light-200" role="status">{t("watchPage.loading")}</p>
      </main>
    );
  }

  if (hasDetailError || !media) {
    return (
      <main className="min-h-screen bg-primary px-4 py-10 pb-24 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p role="alert" className="text-red-300">{t("watchPage.error")}</p>
          <Link to="/" className="mt-4 inline-block text-amber-200 underline underline-offset-4">
            {t("nav.home")}
          </Link>
        </div>
      </main>
    );
  }

  const title = getTitle(media);
  const releaseDate = getReleaseDate(media);
  const poster = media.poster_path
    ? `https://image.tmdb.org/t/p/w342/${media.poster_path}`
    : "/images/no-movie.png";
  const selectedVideoName = activeVideo?.name ?? title;
  const certification = mediaType === "tv"
    ? getTVCertification(media.content_ratings)
    : getCertification(media.release_dates);
  const actors = media.credits?.cast?.slice(0, 9) ?? [];
  const releaseYear = getReleaseDate(media);
  const countries = media.production_countries?.map((country) => country.name).join(" · ")
    || media.origin_country?.join(" · ")
    || t("common.na");
  const languages = media.spoken_languages
    ?.map((language) => locale === "ru-RU"
      ? language.name || language.english_name
      : language.english_name)
    .join(" · ")
    || media.original_language?.toUpperCase()
    || t("common.na");
  const companies = media.production_companies?.map((company) => company.name).join(" · ")
    || t("common.na");
  const directors = media.credits?.crew
    ?.filter((crewMember) => crewMember.job === "Director")
    .map((director) => director.name) ?? [];

  const shareTitle = async () => {
    setShareMessage("");
    try {
      if (navigator.share) {
        await navigator.share({ title, url: window.location.href });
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

  const handleVideoSelect = (videoKey) => {
    setActiveVideoKey(videoKey);
    window.requestAnimationFrame(() => {
      playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  return (
    <main className="min-h-screen bg-primary px-4 py-8 pb-24 text-white sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={handleBack}
          className="mb-6 text-sm font-semibold text-light-200 transition hover:text-white"
        >
          ← {t("watchPage.backToTitle")}
        </button>

        <header className="mb-6 flex items-end gap-4">
          <img
            src={poster}
            alt=""
            className="hidden aspect-[2/3] w-20 shrink-0 rounded-xl object-cover sm:block"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
              {mediaType === "tv" ? t("detail.series") : t("detail.film")}
            </p>
            <h1 className="!mx-0 !max-w-none !text-left text-2xl font-bold sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-light-200">
              {certification && (
                <span className="rounded border border-white/20 px-1.5 py-0.5 text-xs">
                  {certification}
                </span>
              )}
              {releaseDate.slice(0, 4)}
              {media.vote_average > 0 && <span>· ★ {media.vote_average.toFixed(1)}</span>}
            </p>
          </div>
        </header>

        <section
          ref={playerRef}
          className="scroll-mt-24 overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-black/30"
        >
          {activeVideo ? (
            <div className="aspect-video w-full">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.key}?rel=0${activeVideoKey ? "&autoplay=1" : ""}`}
                title={selectedVideoName}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="flex aspect-video items-center justify-center px-6 text-center text-sm text-light-200">
              {t("watchPage.noVideos")}
            </div>
          )}
        </section>
        {activeVideo && (
          <a
            href={`https://www.youtube.com/watch?v=${activeVideo.key}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex text-sm font-semibold text-amber-200 underline underline-offset-4 hover:text-amber-100"
          >
            {t("watchPage.openOnYouTube")} ↗
          </a>
        )}
        <p className="mt-3 text-xs leading-5 text-light-200">
          {t("watchPage.mediaDisclaimer")}
        </p>

        <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
                {t("detail.overview")}
              </p>
              <p className="mt-3 max-w-4xl text-sm leading-7 text-gray-200 sm:text-base">
                {media.overview || t("detail.noOverview")}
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
                onClick={shareTitle}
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

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.85fr)]">
          {actors.length > 0 && <MovieActors actors={actors} />}
          <MediaDetailsList
            movie={media}
            locale={locale}
            mediaType={mediaType}
            countries={countries}
            releaseYear={releaseYear}
            languages={languages}
            companies={companies}
          />
        </div>

        <section className="mt-8">
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label={t("watchPage.gallery")}>
            {GALLERY_TABS.map((tab) => {
              const count = tab === "videos"
                ? videos.length
                : (tab === "backdrops" ? images?.backdrops?.length : images?.posters?.length) ?? 0;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    activeTab === tab
                      ? "border-amber-200/50 bg-amber-200/10 text-amber-100"
                      : "border-white/10 bg-white/[0.03] text-light-200 hover:text-white"
                  }`}
                >
                  {t(`watchPage.${tab}`)} <span className="ml-1 text-xs opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          {activeTab === "videos" ? (
            videos.length > 0 ? (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((video) => (
                  <li key={video.id}>
                    <div className={`overflow-hidden rounded-xl border transition ${
                      activeVideo?.key === video.key
                        ? "border-amber-200/60 bg-amber-200/5"
                        : "border-white/10 bg-white/[0.03] hover:border-white/25"
                    }`}>
                      <button
                        type="button"
                        onClick={() => handleVideoSelect(video.key)}
                        aria-pressed={activeVideo?.key === video.key}
                        className="group w-full text-left"
                      >
                        <div className="relative aspect-video bg-black">
                          <img
                            src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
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
                          <span className="block truncate text-sm font-semibold text-white">{video.name}</span>
                          <span className="mt-1 block text-xs text-light-200">{video.type}</span>
                        </span>
                      </button>
                      <a
                        href={`https://www.youtube.com/watch?v=${video.key}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block border-t border-white/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:text-amber-100"
                      >
                        {t("watchPage.openOnYouTube")} ↗
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-light-200">
                {t("watchPage.noVideos")}
              </p>
            )
          ) : visibleImages.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {visibleImages.map((image, index) => (
                <li key={`${image.file_path}-${index}`}>
                  <a
                    href={`https://image.tmdb.org/t/p/original${image.file_path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]"
                  >
                    <img
                      src={`https://image.tmdb.org/t/p/w500${image.file_path}`}
                      alt={t(`watchPage.${activeTab}Alt`, { title, number: index + 1 })}
                      loading="lazy"
                      decoding="async"
                      className="aspect-video w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-light-200">
              {t("watchPage.noImages")}
            </p>
          )}
        </section>

        <WhereToWatch mediaType={mediaType} mediaId={media.id} />

        {mediaType === "movie" && media.belongs_to_collection && (
          <section className="mt-10">
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
                {t("watchPage.collectionEyebrow")}
              </p>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                {collection?.name ?? media.belongs_to_collection.name}
              </h2>
              <p className="mt-1 text-sm text-light-200">{t("watchPage.releaseOrder")}</p>
              <p className="mt-1 text-xs text-light-200">{t("watchPage.collectionNote")}</p>
            </div>
            {collectionId && !isCollectionCurrent ? (
              <p className="text-sm text-light-200" role="status">{t("watchPage.loadingCollection")}</p>
            ) : collectionResult?.requestKey === collectionRequestKey && collectionResult.error ? (
              <p className="text-sm text-light-200" role="status">{t("watchPage.collectionUnavailable")}</p>
            ) : (
              <ol className="grid grid-cols-2 gap-4 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
                {orderedCollection.map((part, index) => (
                  <li key={part.id} className="relative">
                    <Link
                      to={`/watch/${part.media_type ?? "movie"}/${part.id}`}
                      state={{ from: location }}
                      className={`block overflow-hidden rounded-xl border transition hover:border-amber-200/50 ${
                        part.id === media.id ? "border-amber-200/60" : "border-white/10"
                      }`}
                    >
                      <div className="relative aspect-[2/3] bg-white/5">
                        <img
                          src={part.poster_path
                            ? `https://image.tmdb.org/t/p/w342/${part.poster_path}`
                            : "/images/no-movie.png"
                          }
                          alt={getTitle(part)}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-black/80 text-sm font-bold text-amber-200">
                          {index + 1}
                        </span>
                      </div>
                      <span className="block p-2">
                        <span className="block truncate text-sm font-semibold">{getTitle(part)}</span>
                        <span className="text-xs text-light-200">{getReleaseDate(part).slice(0, 4) || t("common.na")}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {mediaType === "tv" && seasons.length > 0 && (
          <section className="mt-10">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
                  {t("watchPage.seriesOrder")}
                </p>
                <h2 className="mt-1 text-xl font-bold sm:text-2xl">{t("watchPage.episodes")}</h2>
              </div>
              <label className="grid gap-1 text-xs font-semibold text-light-200">
                {t("watchPage.season")}
                <select
                  value={selectedSeason?.season_number ?? ""}
                  onChange={(event) => setSelectedSeasonNumber(Number(event.target.value))}
                  className="min-w-40 rounded-lg border border-white/10 bg-[#151720] px-3 py-2 text-sm text-white"
                >
                  {seasons.map((season) => (
                    <option key={season.id} value={season.season_number}>{season.name}</option>
                  ))}
                </select>
              </label>
            </div>

            {!isSeasonCurrent ? (
              <p className="text-sm text-light-200" role="status">{t("watchPage.loadingEpisodes")}</p>
            ) : seasonResult.error ? (
              <p className="text-sm text-red-300" role="alert">{t("watchPage.episodesError")}</p>
            ) : seasonData?.episodes?.length ? (
              <>
                <ol className="space-y-3">
                  {visibleEpisodes.map((episode) => (
                    <li key={episode.id} className="flex gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                      {episode.still_path && (
                        <img
                          src={`https://image.tmdb.org/t/p/w300${episode.still_path}`}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="hidden aspect-video w-40 shrink-0 rounded-lg object-cover sm:block"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-amber-200">
                          {t("watchPage.episodeNumber", {
                            season: selectedSeason.season_number,
                            episode: episode.episode_number,
                          })}
                          {episode.air_date && ` · ${episode.air_date}`}
                        </p>
                        <h3 className="mt-1 font-bold text-white">{episode.name}</h3>
                        {episode.overview && (
                          <p className="mt-1 line-clamp-3 text-sm leading-6 text-light-200">{episode.overview}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
                {visibleEpisodes.length < sortedEpisodes.length && (
                  <button
                    type="button"
                    onClick={() => setEpisodeLimit((current) => ({
                      requestKey: seasonRequestKey,
                      count: (current.requestKey === seasonRequestKey
                        ? current.count
                        : EPISODES_PER_PAGE) + EPISODES_PER_PAGE,
                    }))}
                    className="mt-4 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-amber-200/50 hover:bg-white/10"
                  >
                    {t("watchPage.showMoreEpisodes")}
                  </button>
                )}
              </>
            ) : (
              <p className="text-sm text-light-200">{t("watchPage.noEpisodes")}</p>
            )}
          </section>
        )}

        {keywords.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-xl font-bold sm:text-2xl">{t("watchPage.keywords")}</h2>
            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword) => (
                <Link
                  key={keyword.id}
                  to={`/explore/${mediaType}?keyword=${keyword.id}&keywordName=${encodeURIComponent(keyword.name)}`}
                  className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1.5 text-sm text-cyan-100 transition hover:border-cyan-200/50 hover:bg-cyan-400/20"
                >
                  {keyword.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold sm:text-2xl">{t("watchPage.recommendations")}</h2>
          {recommendations.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
              {recommendations.slice(0, 12).map((recommendation) => (
                <li key={`${mediaType}-${recommendation.id}`}>
                  <MediaCard media={recommendation} mediaType={mediaType} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-light-200">{t("watchPage.noRecommendations")}</p>
          )}
        </section>
      </div>
    </main>
  );
}

export default TitleWatchPage;
