export const formatMoney = (n, locale = "en-US") => {
  if (!n) return locale === "ru-RU" ? "Нет данных" : "N/A";
  const amount = (n / 1_000_000).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return locale === "ru-RU" ? `${amount} млн $` : `$${amount} million`;
};
export const formatRuntime = (m, locale = "en-US") => {
  if (!m) return locale === "ru-RU" ? "Нет данных" : "N/A";
  const hours = Math.floor(m / 60);
  const minutes = m % 60;
  return locale === "ru-RU" ? `${hours} ч ${minutes} мин` : `${hours}h ${minutes}m`;
};

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
export const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  },
};
export const TITLES = {
  trending: "Trending Now",
  movie: "Popular Movies",
  tv: "Popular TV Shows",
};

// mediaType: 'movie' | 'tv'
export async function getMediaById(mediaType, id, locale = "en-US") {
  const appendMap = {
    movie: "credits,videos,release_dates,similar",
    tv: "credits,videos,content_ratings,similar",
  };
  const response = await fetch(
    `${API_BASE_URL}/${mediaType}/${id}?include_adult=false&language=${encodeURIComponent(locale)}&append_to_response=${appendMap[mediaType]}`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.status_message || `-[TMDB]-Failed to fetch ${mediaType} details`);
  return data;
}

export async function getWatchPageMedia(mediaType, id, locale = "en-US") {
  if (!["movie", "tv"].includes(mediaType)) {
    throw new Error("-[TMDB]-Unsupported media type");
  }
  const mediaDetails = mediaType === "movie"
    ? "credits,release_dates"
    : "credits,content_ratings";
  const appendToResponse = [
    "videos",
    "images",
    "recommendations",
    "similar",
    "keywords",
    mediaDetails,
  ].join(",");
  const response = await fetch(
    `${API_BASE_URL}/${mediaType}/${id}?include_adult=false&language=${encodeURIComponent(locale)}&append_to_response=${appendToResponse}`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.status_message || `-[TMDB]-Failed to fetch ${mediaType} watch page`);
  }
  return data;
}

export async function getCollectionById(collectionId, locale = "en-US") {
  const response = await fetch(
    `${API_BASE_URL}/collection/${collectionId}?language=${encodeURIComponent(locale)}`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.status_message || "-[TMDB]-Failed to fetch collection");
  }
  return data;
}

export async function getSeasonByNumber(seriesId, seasonNumber, locale = "en-US") {
  const response = await fetch(
    `${API_BASE_URL}/tv/${seriesId}/season/${seasonNumber}?language=${encodeURIComponent(locale)}`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.status_message || "-[TMDB]-Failed to fetch season");
  }
  return data;
}

export async function getTrendingAll(page = 1, locale = "en-US") {
  const response = await fetch(
    `${API_BASE_URL}/trending/all/day?page=${page}&language=${encodeURIComponent(locale)}`, API_OPTIONS);
  const data = await response.json();
  if (!response.ok) throw new Error(data.status_message || "-[TMDB]-Failed to fetch trending");
  return data;
}

export async function getMediaVideos(mediaType, id, locale = "en-US") {
  if (!["movie", "tv"].includes(mediaType)) {
    throw new Error("-[TMDB]-Unsupported media type");
  }
  const response = await fetch(
    `${API_BASE_URL}/${mediaType}/${id}/videos?language=${encodeURIComponent(locale)}`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.status_message || `-[TMDB]-Failed to fetch ${mediaType} videos`);
  }
  return data.results ?? [];
}

export async function searchMulti(query, page = 1, locale = "en-US") {
  const response = await fetch(
    `${API_BASE_URL}/search/multi?include_adult=false&query=${encodeURIComponent(query)}&page=${page}&language=${encodeURIComponent(locale)}`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.status_message || "-[TMDB]-Failed to search");
  return data;
}

export async function discoverMedia(mediaType,
  { page = 1, genreId = "", year = "", keywordId = "", locale = "en-US" } = {}) {
  const params = new URLSearchParams({
    include_adult: "false",
    page: String(page),
    sort_by: "popularity.desc",
    language: locale,
  });
  if (genreId) params.set("with_genres", genreId);
  if (year) params.set(mediaType === "tv" ? "first_air_date_year" : "primary_release_year", year);
  if (keywordId) params.set("with_keywords", keywordId);

  const response = await fetch(`${API_BASE_URL}/discover/${mediaType}?${params.toString()}`, API_OPTIONS);
  const data = await response.json();

  if (!response.ok) throw new Error(data.status_message || `-[TMDB]-Failed to discover ${mediaType}`);
  return data;
}

export async function getTopRatedMovies(page = 1, locale = "en-US") {
  const response = await fetch(`${API_BASE_URL}/movie/top_rated?page=${page}&language=${encodeURIComponent(locale)}`, API_OPTIONS);
  const data = await response.json();
  if (!response.ok) throw new Error(data.status_message || "-[TMDB]-Failed to fetch top rated movies");
  return data;
}

// mediaType: 'movie' | 'tv'
export async function getGenres(mediaType, locale = "en-US") {
  const response = await fetch(
    `${API_BASE_URL}/genre/${mediaType}/list?language=${encodeURIComponent(locale)}`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.status_message || `-[TMDB]-Failed to fetch ${mediaType} genres`);
  return data.genres || [];
}

export async function getWatchProviders(mediaType, id) {
  const response = await fetch(
    `${API_BASE_URL}/${mediaType}/${id}/watch/providers`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.status_message || `-[TMDB]-Failed to fetch ${mediaType} watch providers`);
  }
  return data.results || {};
}

export async function getCountries(locale = "en-US") {
  const response = await fetch(
    `${API_BASE_URL}/configuration/countries?language=${encodeURIComponent(locale)}`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.status_message || "-[TMDB]-Failed to fetch countries");
  }
  return data;
}

export async function getPersonById(personId, locale = "en-US") {
  const response = await fetch(
    `${API_BASE_URL}/person/${personId}?language=${encodeURIComponent(locale)}&append_to_response=combined_credits`,
    API_OPTIONS
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.status_message || "-[TMDB]-Failed to fetch person details");
  }
  return data;
}

export function getTrailer(videos) {
  if (!videos?.results?.length) return null;
  const trailer = videos.results.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official);
  const fallback = videos.results.find((v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"));
  return trailer || fallback || null;
}

// Movie certification (release_dates shape)
export function getCertification(releaseDates) {
  if (!releaseDates?.results?.length) return null;
  const us = releaseDates.results.find((r) => r.iso_3166_1 === "US");
  const withCert = us?.release_dates?.find((rd) => rd.certification);
  return withCert?.certification || null;
}

// TV certification (content_ratings shape — different key, no nested array)
export function getTVCertification(contentRatings) {
  if (!contentRatings?.results?.length) return null;
  const us = contentRatings.results.find((r) => r.iso_3166_1 === "US");
  return us?.rating || null;
}