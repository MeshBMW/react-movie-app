// context/FavoritesContext.jsx
import { useFavorites } from "../hooks/useFavorites";
import { FavoritesContext } from "./favorites-context.js";

export function FavoritesProvider({ children }) {
  const favorites = useFavorites();
  return (
    <FavoritesContext.Provider value={favorites}>
      {children}
    </FavoritesContext.Provider>
  );
}
