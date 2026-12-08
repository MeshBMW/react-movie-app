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
        <>
            <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090a10]/85 px-4 py-3 backdrop-blur-xl sm:px-8">
                <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                    <NavLink to="/" end className="flex shrink-0 items-center gap-2.5 text-sm font-extrabold tracking-wide text-white sm:text-base">
                        <span className="grid size-9 place-items-center rounded-xl bg-amber-300 text-base text-[#15120a] shadow-lg shadow-amber-500/10" aria-hidden="true">
                            ▣
                        </span>
                        TRAILER FINDER
                    </NavLink>

                    <div className="hidden items-center gap-1 md:flex">
                        <NavLink to="/explore/trending" className={linkClass}>Discover</NavLink>
                        <NavLink to="/explore/movie" className={linkClass}>Movies</NavLink>
                        <NavLink to="/explore/tv" className={linkClass}>Series</NavLink>
                        <NavLink to="/watchlist" className={linkClass}>
                            My list
                            {favorites.length > 0 && (
                                <span className="ml-2 rounded-full bg-amber-300/15 px-2 py-0.5 text-xs text-amber-200">
                                    {favorites.length}
                                </span>
                            )}
                        </NavLink>
                    </div>

                    {user ? (
                        <div ref={profileRef} className="relative">
                            <button
                                type="button"
                                aria-expanded={isProfileOpen}
                                aria-haspopup="menu"
                                onClick={() => setIsProfileOpen((open) => !open)}
                                className="flex max-w-48 items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3 text-sm text-white transition hover:bg-white/10"
                            >
                                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-violet-400/20 font-bold text-violet-100">
                                    {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
                                </span>
                                <span className="truncate">{user.name || user.email}</span>
                                <span aria-hidden="true" className="text-light-200">{isProfileOpen ? "▴" : "▾"}</span>
                            </button>

                            {isProfileOpen && (
                                <div role="menu" className="absolute right-0 top-full z-40 mt-2 min-w-52 rounded-xl border border-white/10 bg-[#151720] p-2 shadow-2xl">
                                    <p className="truncate border-b border-white/10 px-3 py-2 text-sm text-light-200">{user.email}</p>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={handleLogout}
                                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-white transition hover:bg-white/10"
                                    >
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <NavLink to="/login" className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#11131a] transition hover:bg-amber-200">
                            Sign in
                        </NavLink>
                    )}
                </nav>
                {authError && (
                    <p role="alert" className="mx-auto mt-2 max-w-7xl text-right text-sm text-red-400">{authError}</p>
                )}
            </header>

            <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/10 bg-[#0c0d13]/95 px-3 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur-xl md:hidden">
                {[
                    { to: "/", label: "Home", icon: "⌂", end: true },
                    { to: "/explore/trending", label: "Discover", icon: "⌕" },
                    { to: "/watchlist", label: "My list", icon: "♡" },
                ].map(({ to, label, icon, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) => `flex flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] transition-colors ${isActive ? "text-amber-200" : "text-light-200 hover:text-white"}`}
                    >
                        <span aria-hidden="true" className="text-xl leading-6">{icon}</span>
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>
        </>
    );
}

export default Navbar;