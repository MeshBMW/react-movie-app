import { useEffect, useMemo, useState } from "react";
import { getCountries, getWatchProviders } from "../services/tmdb.js";
import { useLanguage } from "../context/language-context.js";
import { useRegion } from "../context/region-context.js";

const PROVIDER_CATEGORIES = [
  ["free", "where.free"],
  ["ads", "where.ads"],
  ["flatrate", "where.subscription"],
  ["rent", "where.rent"],
  ["buy", "where.buy"],
];

function WhereToWatch({ mediaType, mediaId }) {
  const { locale, t } = useLanguage();
  const { region, setRegion, isDetecting, detectionFailed } = useRegion();
  const [providerResult, setProviderResult] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRegionPickerOpen, setIsRegionPickerOpen] = useState(false);
  const [countryResult, setCountryResult] = useState(null);
  const [countryRetryCount, setCountryRetryCount] = useState(0);
  const providerRequestKey = `${mediaType}:${mediaId}:${retryCount}`;
  const countryRequestKey = `${locale}:${countryRetryCount}`;
  const isProviderResultCurrent = providerResult?.requestKey === providerRequestKey;
  const isLoading = !isProviderResultCurrent;
  const error = isProviderResultCurrent && providerResult.error;
  const availabilityByRegion =
    isProviderResultCurrent && !providerResult.error ? providerResult.results : {};
  const isCountryResultCurrent = countryResult?.requestKey === countryRequestKey;
  const countries = useMemo(
    () => isCountryResultCurrent && !countryResult.error ? countryResult.countries : [],
    [isCountryResultCurrent, countryResult]
  );
  const isLoadingCountries = isRegionPickerOpen && !isCountryResultCurrent;
  const countryError = isCountryResultCurrent && countryResult.error;

  useEffect(() => {
    let active = true;

    getWatchProviders(mediaType, mediaId)
      .then((results) => {
        if (active) setProviderResult({ requestKey: providerRequestKey, results });
      })
      .catch((requestError) => {
        console.error("-[WhereToWatch]-Unable to load streaming availability:", requestError);
        if (active) setProviderResult({ requestKey: providerRequestKey, error: true });
      });

    return () => {
      active = false;
    };
  }, [mediaType, mediaId, providerRequestKey]);

  useEffect(() => {
    if (!isRegionPickerOpen || isCountryResultCurrent) return undefined;
    let active = true;

    getCountries(locale)
      .then((countryList) => {
        if (active) {
          setCountryResult({
            requestKey: countryRequestKey,
            countries: countryList,
          });
        }
      })
      .catch((requestError) => {
        console.error("-[WhereToWatch]-Unable to load country list:", requestError);
        if (active) setCountryResult({ requestKey: countryRequestKey, error: true });
      });

    return () => {
      active = false;
    };
  }, [isRegionPickerOpen, isCountryResultCurrent, locale, countryRequestKey]);

  const currentCountry = useMemo(
    () => countries.find((country) => country.iso_3166_1 === region),
    [countries, region]
  );
  const availability = region ? availabilityByRegion[region] : null;
  const hasProviders = PROVIDER_CATEGORIES.some(
    ([category]) => availability?.[category]?.length > 0
  );

  const handleRegionChange = (event) => {
    if (!event.target.value) return;
    setRegion(event.target.value);
    setIsRegionPickerOpen(false);
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
            {t("where.eyebrow")}
          </p>
          <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
            {t("where.title")}
          </h2>
          <p className="mt-2 text-sm text-light-200">
            {isDetecting
              ? t("where.detecting")
              : region
                ? t("where.currentRegion", {
                    country: (locale === "ru-RU" ? currentCountry?.native_name : currentCountry?.english_name) ?? region,
                    code: region,
                  })
                : t("where.noRegion")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsRegionPickerOpen((open) => !open)}
          className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:border-amber-200/50 hover:bg-white/10"
          aria-expanded={isRegionPickerOpen}
        >
          {isRegionPickerOpen ? t("where.closePicker") : t("where.changeRegion")}
        </button>
      </div>

      {isRegionPickerOpen && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {isLoadingCountries ? (
            <p className="text-sm text-light-200" role="status">{t("where.loadingCountries")}</p>
          ) : countryError ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-red-300" role="alert">{t("where.countryError")}</p>
              <button
                type="button"
                onClick={() => setCountryRetryCount((count) => count + 1)}
                className="text-sm font-semibold text-amber-200 underline underline-offset-4"
              >
                {t("where.retry")}
              </button>
            </div>
          ) : (
            <label className="flex flex-wrap items-center gap-3 text-sm text-light-200">
              <span>{t("where.selectRegion")}</span>
              <select
                value={region ?? ""}
                onChange={handleRegionChange}
                className="max-w-full rounded-lg border border-white/10 bg-[#151720] px-3 py-2 text-white"
              >
                {!region && <option value="">{t("where.selectPlaceholder")}</option>}
                {countries.map((country) => (
                  <option key={country.iso_3166_1} value={country.iso_3166_1}>
                    {locale === "ru-RU"
                      ? country.native_name || country.english_name
                      : country.english_name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {detectionFailed && (
            <p className="w-full text-xs text-light-200">{t("where.detectionNote")}</p>
          )}
        </div>
      )}

      <div className="mt-5 border-t border-white/10 pt-5">
        {isDetecting || isLoading ? (
          <p className="text-sm text-light-200" role="status">{t("where.loading")}</p>
        ) : error ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-red-300" role="alert">{t("where.error")}</p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="text-sm font-semibold text-amber-200 underline underline-offset-4"
            >
              {t("where.retry")}
            </button>
          </div>
        ) : !region ? (
          <p className="text-sm text-light-200">{t("where.selectPrompt")}</p>
        ) : !hasProviders ? (
          <p className="text-sm text-light-200">{t("where.none")}</p>
        ) : (
          <>
            <div className="space-y-4">
              {PROVIDER_CATEGORIES.map(([category, labelKey]) => {
                const providers = availability?.[category];
                if (!providers?.length) return null;

                return (
                  <div key={category}>
                    <h3 className="text-sm font-semibold text-white">{t(labelKey)}</h3>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {providers.map((provider) => (
                        <li
                          key={`${category}-${provider.provider_id}`}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-light-200"
                        >
                          {provider.provider_name}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            {availability.link && (
              <a
                href={availability.link}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex rounded-full bg-white px-4 py-2 text-sm font-bold text-[#10121a] transition hover:bg-amber-200"
              >
                {t("where.seeOptions")}
              </a>
            )}
          </>
        )}
      </div>

      <div className="mt-5 space-y-1 text-xs text-light-200">
        <p>
          {t("where.attribution")}{" "}
          <a
            href="https://www.justwatch.com/"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-white"
          >
            JustWatch
          </a>
        </p>
        <p>
          {t("where.tmdbAttribution")}{" "}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-white"
          >
            TMDB
          </a>
        </p>
      </div>
    </section>
  );
}
export default WhereToWatch;