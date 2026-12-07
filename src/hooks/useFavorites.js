import { useEffect, useState } from "react";

const STORAGE_KEY = "favorite-movies";

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const getMediaType = (media) => media.media_type ?? (media.title ? "movie" : "tv");

  const isFavorite = (movieId, mediaType) =>
      favorites.some((item) => item.id === movieId && getMediaType(item) === mediaType);

  const toggleFavorite = (media, mediaType) => {
    const type = mediaType ?? getMediaType(media);
    const favourite = {...media, media_type: type};

    setFavorites((prev) => {
      const alreadySaved = prev.some(
          (item) => item.id === media.id && getMediaType(item) === type
      );

      return alreadySaved
          ? prev.filter(
              (item) => !(item.id === media.id && getMediaType(item) === type)
          )
          : [...prev, favourite];
    });
  };

  return { favorites, isFavorite, toggleFavorite };
}