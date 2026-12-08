import { useState, useEffect } from 'react'
import { useDebounce } from "react-use";
import { getTrendingMovies, updateSearchCount } from "../services/appwrite.js";
import { Analytics } from "@vercel/analytics/react"
import Wrapper from "../components/Wrapper.jsx";
import { discoverMedia, getTopRatedMovies, getTrendingAll, searchMulti } from '../services/tmdb.js'
import { useLanguage } from "../context/language-context.js";

function HomePage() {
  const { locale, t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loadedLocale, setLoadedLocale] = useState(null)
  const isLoading = loadedLocale !== locale
  const [errorMessage, setErrorMessage] = useState('')

  const [trendingAll, setTrendingAll] = useState([]);
  const [popularTV, setPopularTV] = useState([]);
  const [trendingSearches, setTrendingSearches] = useState([]);
  const [horrorMovies, setHorrorMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);

  const [searchResultsList, setSearchResultsList] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useDebounce(() => { setDebouncedSearch(searchTerm) }, 600, [searchTerm]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getTrendingAll(1, locale),
      discoverMedia('tv', { locale }),
      discoverMedia('movie', { genreId: '27', locale }),
      getTopRatedMovies(1, locale)
    ]).then(([trendingData, tvData, horrorMoviesData, topRatedData]) => {
      if (cancelled) return;
      setTrendingAll((trendingData.results || []).filter((item) => item.media_type !== 'person'));
      setPopularTV(tvData.results || []);
      setHorrorMovies(horrorMoviesData.results || []);
      setTopRatedMovies(topRatedData.results || []);
      setErrorMessage('');
    }).catch((error) => {
      if (cancelled) return;
      console.log('-[HomePage]-Error loading home sections:', error);
      setErrorMessage(t('common.error'));
    }).finally(() => {
      if (!cancelled) setLoadedLocale(locale);
    });

    return () => { cancelled = true; };
  }, [locale, t]);

  useEffect(() => {
    let cancelled = false;
    const loadTrendingSearches = async () => {
      try {
        const movies = await getTrendingMovies();
        if (!cancelled) setTrendingSearches(movies || []);
      } catch (error) {
        console.log('-[HomePage]-Error fetching trending searches:', error);
      }
    }
    loadTrendingSearches();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const query = debouncedSearch.trim();
    if (!query) return;

    let cancelled = false;

    const runSearchForQuery = async () => {
      setIsSearching(true);
      setErrorMessage('');
      try {
        const data = await searchMulti(query, 1, locale);
        if (cancelled) return;

        const results = (data.results || []).filter((item) => item.media_type !== 'person');
        if (results.length === 0) {
          setErrorMessage(t("search.notFound", { query }));
        }
        setSearchResultsList(results);

        if (results.length > 0) {
          void updateSearchCount(query, results[0], results[0].media_type);
        }
      } catch (error) {
        if (cancelled) return;
        console.log('-[HomePage]-Error searching:', error);
        setErrorMessage(t("search.error"));
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    };

    runSearchForQuery();
    return () => { cancelled = true; };
  }, [debouncedSearch, locale, t]);

  const isSearchMode = debouncedSearch.trim().length > 0;

  return (
    <>
      <Analytics />
      <main>
        <div className="pattern" />
        <Wrapper
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          isLoading={isLoading}
          errorMessage={errorMessage}
          isSearchMode={isSearchMode}
          isSearching={isSearching}
          searchResultsList={searchResultsList}
          trendingAll={trendingAll}
          horrorMovies={horrorMovies}
          topRatedMovies={topRatedMovies}
          popularTV={popularTV}
          trendingSearches={trendingSearches}
        />
      </main>
    </>
  )
}
export default HomePage