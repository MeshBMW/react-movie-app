import { useCallback, useEffect, useRef, useState } from "react";
import {
  createWatchlistRow,
  deleteWatchlistRow,
  listWatchlistRows,
  watchlistRowToMedia,
} from "../services/watchlist.js";

const STORAGE_KEY = "favorite-movies";

function readLocalFavorites() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("-[Favorites]-Error reading local favorites:", error);
    return [];
  }
}

function getMediaType(media) {
  return media.media_type ?? (media.title ? "movie" : "tv");
}

function getMediaKey(media, mediaType = getMediaType(media)) {
  return `${mediaType}:${media.id}`;
}

export function useFavorites(userId, emailVerified = false) {
  const [favorites, setFavorites] = useState(() =>
    userId ? [] : readLocalFavorites()
  );
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [error, setError] = useState("");
  const favoritesRef = useRef(favorites);
  const pendingRef = useRef(new Set());

  useEffect(() => {
    favoritesRef.current = favorites;
  }, [favorites]);

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;

    const loadWatchlist = async () => {
      let rows = [];
      const migratedRows = [];
      try {
        rows = await listWatchlistRows(userId);
        const existingKeys = new Set(
          rows.map((row) => `${row.media_type}:${row.media_id}`)
        );
        const localFavorites = readLocalFavorites();

        if (emailVerified) {
          for (const media of localFavorites) {
            const type = getMediaType(media);
            const key = getMediaKey(media, type);
            if (existingKeys.has(key)) continue;
            const row = await createWatchlistRow(userId, media, type);
            migratedRows.push(row);
            existingKeys.add(key);
          }
        }

        if (emailVerified && localFavorites.length > 0) localStorage.removeItem(STORAGE_KEY);
        if (!cancelled) {
          const nextFavorites = [...rows, ...migratedRows].map(watchlistRowToMedia);
          favoritesRef.current = nextFavorites;
          setFavorites(nextFavorites);
        }
      } catch (loadError) {
        console.error("-[Favorites]-Error loading account watchlist:", loadError);
        if (!cancelled) {
          const availableFavorites = [...rows, ...migratedRows].map(watchlistRowToMedia);
          favoritesRef.current = availableFavorites;
          setFavorites(availableFavorites);
          setError("Could not sync your watchlist. Refresh the page to try again.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadWatchlist();

    return () => {
      cancelled = true;
    };
  }, [userId, emailVerified]);

  const isFavorite = useCallback((mediaId, mediaType) =>
    favorites.some(
      (item) => item.id === mediaId && getMediaType(item) === mediaType
    ), [favorites]);

  const toggleFavorite = useCallback(async (media, mediaType) => {
    if (isLoading) return;
    if (userId && !emailVerified) return;
    const type = mediaType ?? getMediaType(media);
    const key = getMediaKey(media, type);
    if (pendingRef.current.has(key)) return;
    pendingRef.current.add(key);

    try {
      const currentFavorites = favoritesRef.current;
      const existing = currentFavorites.find(
        (item) => getMediaKey(item) === key
      );

      let nextFavorites;
      if (existing) {
        if (userId) {
          if (!existing.$id) throw new Error("The saved watchlist row is missing its ID.");
          await deleteWatchlistRow(existing.$id);
        } else {
          const localFavorites = currentFavorites.filter(
            (item) => getMediaKey(item) !== key
          );
          localStorage.setItem(STORAGE_KEY, JSON.stringify(localFavorites));
          nextFavorites = localFavorites;
        }

        if (userId) {
          nextFavorites = currentFavorites.filter(
            (item) => getMediaKey(item) !== key
          );
        }
      } else if (userId) {
        const row = await createWatchlistRow(userId, media, type);
        nextFavorites = [...currentFavorites, watchlistRowToMedia(row)];
      } else {
        nextFavorites = [...currentFavorites, { ...media, media_type: type }];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextFavorites));
      }

      favoritesRef.current = nextFavorites;
      setFavorites(nextFavorites);
      setError("");
    } finally {
      pendingRef.current.delete(key);
    }
  }, [emailVerified, isLoading, userId]);

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    isLoading,
    error,
    canManageWatchlist: !userId || emailVerified,
  };
}
