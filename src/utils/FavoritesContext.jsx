// context/FavoritesContext.jsx
import { useAuth } from "../context/auth-context.js";
import { useFavorites } from "../hooks/useFavorites";
import { FavoritesContext } from "./favorites-context.js";

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.$id;

  return (
    <FavoritesForUser key={userId ?? "guest"} userId={userId}>
      {children}
    </FavoritesForUser>
  );
}

function FavoritesForUser({ children, userId }) {
  const favorites = useFavorites(userId);

  return (
    <FavoritesContext.Provider value={favorites}>
      {children}
    </FavoritesContext.Provider>
  );
}
