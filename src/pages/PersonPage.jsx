import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import MediaCard from "../components/MediaCard.jsx";
import { useLanguage } from "../context/language-context.js";
import { getPersonById } from "../services/tmdb.js";

const CREDIT_PAGE_SIZE = 24;

function getCreditDate(credit) {
  return credit.release_date ?? credit.first_air_date ?? "";
}

function PersonPage() {
  const { personId } = useParams();
  const { locale, t } = useLanguage();
  const [personResult, setPersonResult] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [visibleCreditCount, setVisibleCreditCount] = useState(CREDIT_PAGE_SIZE);
  const requestKey = `${personId}:${locale}`;
  const hasCurrentResult = personResult?.requestKey === requestKey;
  const isLoading = !hasCurrentResult;
  const hasError = hasCurrentResult && personResult.error;
  const person = hasCurrentResult && !personResult.error ? personResult.person : null;

  useEffect(() => {
    let active = true;

    getPersonById(personId, locale)
      .then((result) => {
        if (active) setPersonResult({ requestKey, person: result });
      })
      .catch((error) => {
        console.error("-[PersonPage]-Unable to load person:", error);
        if (active) setPersonResult({ requestKey, error: true });
      });

    return () => {
      active = false;
    };
  }, [personId, locale, requestKey]);

  const castCredits = useMemo(() => {
    const credits = person?.combined_credits?.cast ?? [];
    const uniqueCredits = new Map();

    for (const credit of credits) {
      if (!["movie", "tv"].includes(credit.media_type) || credit.adult) continue;
      uniqueCredits.set(`${credit.media_type}-${credit.id}`, credit);
    }

    return [...uniqueCredits.values()].sort((a, b) => getCreditDate(b).localeCompare(getCreditDate(a)));
  }, [person]);

  const knownFor = useMemo(
    () => [...castCredits]
      .sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0))
      .slice(0, 6),
    [castCredits]
  );
  const filteredCredits = typeFilter === "all"
    ? castCredits
    : castCredits.filter((credit) => credit.media_type === typeFilter);
  const visibleCredits = filteredCredits.slice(0, visibleCreditCount);

  return (
    <main className="min-h-screen bg-primary px-4 py-8 pb-24 text-white sm:px-8 sm:py-12">
      {isLoading ? (
        <p className="mx-auto max-w-7xl text-light-200" role="status">{t("person.loading")}</p>
      ) : hasError || !person ? (
        <section className="mx-auto max-w-7xl">
          <p className="text-red-300" role="alert">{t("person.error")}</p>
          <Link to="/" className="mt-4 inline-block text-amber-200 underline underline-offset-4">
            {t("nav.home")}
          </Link>
        </section>
      ) : (
        <div className="mx-auto max-w-7xl">
          <Link to="/" className="mb-6 inline-block text-sm text-light-200 transition hover:text-white">
            ← {t("person.back")}
          </Link>

          <div className="grid items-start gap-8 md:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
            <aside>
              <img
                src={person.profile_path
                  ? `https://image.tmdb.org/t/p/w500/${person.profile_path}`
                  : "/images/no-image.jpg"
                }
                alt={t("person.photoAlt", { name: person.name })}
                className="mx-auto aspect-[2/3] w-full max-w-xs rounded-2xl border border-white/10 object-cover shadow-2xl shadow-black/30 md:max-w-none"
                fetchPriority="high"
              />

              <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h2 className="text-lg font-bold">{t("person.personalInfo")}</h2>
                <dl className="mt-4 space-y-4 text-sm">
                  {person.known_for_department && (
                    <div>
                      <dt className="font-semibold text-white">{t("person.department")}</dt>
                      <dd className="mt-1 text-light-200">{person.known_for_department}</dd>
                    </div>
                  )}
                  {person.birthday && (
                    <div>
                      <dt className="font-semibold text-white">{t("person.birthday")}</dt>
                      <dd className="mt-1 text-light-200">{person.birthday}</dd>
                    </div>
                  )}
                  {person.place_of_birth && (
                    <div>
                      <dt className="font-semibold text-white">{t("person.birthplace")}</dt>
                      <dd className="mt-1 text-light-200">{person.place_of_birth}</dd>
                    </div>
                  )}
                  {person.also_known_as?.length > 0 && (
                    <div>
                      <dt className="font-semibold text-white">{t("person.alsoKnownAs")}</dt>
                      <dd className="mt-1 text-light-200">{person.also_known_as.slice(0, 5).join(", ")}</dd>
                    </div>
                  )}
                </dl>
              </section>
            </aside>

            <div className="min-w-0">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
                {person.known_for_department || t("person.profile")}
              </p>
              <h1 className="!mx-0 !max-w-none !text-left text-3xl font-bold sm:text-5xl">
                {person.name}
              </h1>

              <section className="mt-7">
                <h2 className="text-xl font-bold sm:text-2xl">{t("person.biography")}</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-light-200 sm:text-base">
                  {person.biography || t("person.noBiography")}
                </p>
              </section>

              {knownFor.length > 0 && (
                <section className="mt-9">
                  <h2 className="mb-4 text-xl font-bold sm:text-2xl">{t("person.knownFor")}</h2>
                  <ul className="grid grid-cols-2 gap-4 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
                    {knownFor.map((credit) => (
                      <li key={`${credit.media_type}-${credit.id}`}>
                        <MediaCard media={credit} mediaType={credit.media_type} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="mt-10">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold sm:text-2xl">{t("person.filmography")}</h2>
                    <p className="mt-1 text-sm text-light-200">
                      {t("person.creditCount", { count: filteredCredits.length })}
                    </p>
                  </div>
                  <div className="flex gap-2" role="group" aria-label={t("person.filterCredits")}>
                    {[
                      ["all", t("person.all")],
                      ["movie", t("person.movies")],
                      ["tv", t("person.series")],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={typeFilter === value}
                        onClick={() => {
                          setTypeFilter(value);
                          setVisibleCreditCount(CREDIT_PAGE_SIZE);
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                          typeFilter === value
                            ? "border-amber-200/50 bg-amber-200/10 text-amber-100"
                            : "border-white/10 bg-white/[0.03] text-light-200 hover:text-white"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {visibleCredits.length > 0 ? (
                  <>
                    <ul className="grid grid-cols-2 gap-4 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5">
                      {visibleCredits.map((credit) => (
                        <li key={`${credit.media_type}-${credit.id}`}>
                          <MediaCard media={credit} mediaType={credit.media_type} />
                        </li>
                      ))}
                    </ul>
                    {visibleCredits.length < filteredCredits.length && (
                      <button
                        type="button"
                        onClick={() => setVisibleCreditCount((count) => count + CREDIT_PAGE_SIZE)}
                        className="mt-6 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-amber-200/50 hover:bg-white/10"
                      >
                        {t("person.showMore")}
                      </button>
                    )}
                  </>
                ) : (
                  <p className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-light-200">
                    {t("person.noCredits")}
                  </p>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default PersonPage;
