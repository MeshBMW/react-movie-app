// context/FavoritesContext.jsx
import { useAuth } from "../context/auth-context.js";
import { useFavorites } from "../hooks/useFavorites";
import { FavoritesContext } from "./favorites-context.js";

export function FavoritesProvider({ children }) {
  const { user, emailVerified } = useAuth();
  const userId = user?.$id;

  return (
    <FavoritesForUser key={userId ?? "guest"} userId={userId} emailVerified={emailVerified}>
      {children}
    </FavoritesForUser>
  );
}

function FavoritesForUser({ children, userId, emailVerified }) {
  const favorites = useFavorites(userId, emailVerified);

  return (
    <FavoritesContext.Provider value={favorites}>
      {children}
    </FavoritesContext.Provider>
  );
}
