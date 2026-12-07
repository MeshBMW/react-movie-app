import { useState, useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useFavoritesContext } from "../utils/favorites-context.js";

const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm transition-colors ${
        isActive
            ? "bg-white/10 text-white"
            : "text-light-200 hover:bg-white/5 hover:text-white"
    }`;

function Navbar() {
    const { favorites } = useFavoritesContext();
    const { user, logout } = useAuth();
    const [authError, setAuthError] = useState("");

    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const profileRef = useRef(null);

    const handleLogout = async () => {
        setAuthError("");
        try {
            await logout();
            setIsProfileOpen(false);
        } catch (error) {
            setAuthError(error.message || "Unable to log out. Please try again.");
        }
    };

    useEffect(() => {
        const handlePointerDown = (event) => {
            if (!profileRef.current?.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") setIsProfileOpen(false);
        };

        document.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    return (
        <nav
            aria-label="Main navigation"
            className="sticky top-0 z-30 border-b border-white/10 bg-primary/90 px-4 py-3 backdrop-blur-md sm:px-8 lg:px-16"
        >
            <div className="mx-auto flex max-w-370 flex-wrap items-center justify-between gap-3">
                <NavLink to="/" end className="text-lg font-bold text-white">
                    Trailer Finder
                </NavLink>

                <div className="flex flex-wrap items-center justify-end gap-1">
                    <NavLink to="/explore/trending" className={linkClass}>
                        Explore
                    </NavLink>

                    <NavLink to="/watchlist" className={linkClass}>
                        Watchlist
                        {favorites.length > 0 && (
                            <span className="ml-2 rounded-full bg-blue-950 px-2 py-0.5 text-xs">
                {favorites.length}
              </span>
                        )}
                    </NavLink>

                    {user ? (
                        <div ref={profileRef} className="relative">
                            <button
                                type="button"
                                aria-expanded={isProfileOpen}
                                aria-haspopup="menu"
                                onClick={() => setIsProfileOpen((open) => !open)}
                                className="rounded-full border border-white/15 bg-white/5 px-3 py-2 text-sm text-white hover:bg-white/10"
                            >
                                {user.name || user.email}
                                <span className="ml-2" aria-hidden="true">
        {isProfileOpen ? "▴" : "▾"}
      </span>
                            </button>

                            {isProfileOpen && (
                                <div
                                    role="menu"
                                    className="absolute right-0 top-full z-40 mt-2 min-w-48 rounded-xl border border-white/10 bg-dark-100 p-2 shadow-xl"
                                >
                                    <p className="border-b border-white/10 px-3 py-2 text-sm text-light-200">
                                        {user.email}
                                    </p>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={handleLogout}
                                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-white hover:bg-white/10"
                                    >
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <NavLink to="/login" className={linkClass}>
                            Sign in
                        </NavLink>
                    )}
                </div>
            </div>

            {authError && (
                <p role="alert" className="mx-auto mt-2 max-w-370 text-right text-sm text-red-400">
                    {authError}
                </p>
            )}
        </nav>
    );
}

export default Navbar;