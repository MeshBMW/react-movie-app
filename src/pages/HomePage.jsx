import { useState, useEffect } from 'react'
import { useDebounce } from "react-use";
import { getTrendingMovies, updateSearchCount } from "../services/appwrite.js";
import { Analytics } from "@vercel/analytics/react"
import Wrapper from "../components/Wrapper.jsx";
import { discoverMedia, getTopRatedMovies, getTrendingAll, searchMulti } from '../services/tmdb.js'

function HomePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [trendingAll, setTrendingAll] = useState([]);
  const [popularTV, setPopularTV] = useState([]);
  const [trendingSearches, setTrendingSearches] = useState([]);
  const [horrorMovies, setHorrorMovies] = useState([]);
  const [newMovies, setNewMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);

  const [searchResultsList, setSearchResultsList] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const loadHome = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [
        trendingData, tvData, horrorMoviesData, newMoviesData, topRatedData
      ] = await Promise.all([
        getTrendingAll(),
        discoverMedia('tv'),
        discoverMedia('movie', { genreId: '27' }),
        discoverMedia('movie'),
        getTopRatedMovies()
      ]);
      setTrendingAll((trendingData.results || []).filter((item) => item.media_type !== 'person'));
      setPopularTV(tvData.results || []);
      setHorrorMovies(horrorMoviesData.results || []);
      setNewMovies(newMoviesData.results || []);
      setTopRatedMovies(topRatedData.results || []);
    } catch (error) {
      console.log('-[HomePage]-Error loading home sections:', error);
      setErrorMessage('Failed to load. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }

  useDebounce(() => { setDebouncedSearch(searchTerm) }, 600, [searchTerm]);

  useEffect(() => {
    const loadTrendingSearches = async () => {
      try {
        const movies = await getTrendingMovies();
        setTrendingSearches(movies || []);
      } catch (error) {
        console.log('-[HomePage]-Error fetching trending searches:', error);
      }
    }
    loadTrendingSearches();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadHome();
  }, []);

  useEffect(() => {
    const query = debouncedSearch.trim();
    if (!query) return;

    let cancelled = false;

    const runSearchForQuery = async () => {
      setIsSearching(true);
      setErrorMessage('');
      try {
        const data = await searchMulti(query);
        if (cancelled) return;

        const results = (data.results || []).filter((item) => item.media_type !== 'person');
        if (results.length === 0) {
          setErrorMessage(`Not found: '${query}'`);
        }
        setSearchResultsList(results);

        if (results.length > 0) {
          void updateSearchCount(query, results[0], results[0].media_type);
        }
      } catch (error) {
        if (cancelled) return;
        console.log('-[HomePage]-Error searching:', error);
        setErrorMessage('Failed to search. Please try again later.');
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    };

    runSearchForQuery();
    return () => { cancelled = true; };
  }, [debouncedSearch]);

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
          newMovies={newMovies}
          topRatedMovies={topRatedMovies}
          popularTV={popularTV}
          trendingSearches={trendingSearches}
        />
      </main>
    </>
  )
}
export default HomePage