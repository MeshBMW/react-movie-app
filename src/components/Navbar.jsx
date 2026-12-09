import { useState, useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useFavoritesContext } from "../utils/favorites-context.js";
import { useLanguage } from "../context/language-context.js";

const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm transition-colors ${
        isActive
            ? "bg-white/10 text-white"
            : "text-light-200 hover:bg-white/5 hover:text-white"
    }`;

function Navbar() {
    const { favorites } = useFavoritesContext();
    const { user, logout } = useAuth();
    const { language, setLanguage, t } = useLanguage();
    const [authError, setAuthError] = useState("");

    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const profileRef = useRef(null);

    const handleLogout = async () => {
        setAuthError("");
        try {
            await logout();
            setIsProfileOpen(false);
        } catch {
            setAuthError(t("nav.logoutError"));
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
                <nav aria-label={t("nav.main")} className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4">
                    <NavLink to="/" end className="flex min-w-0 shrink items-center gap-2 text-xs font-extrabold tracking-wide text-white sm:gap-2.5 sm:text-base">
                        <span className="grid size-9 place-items-center rounded-xl bg-amber-300 text-base text-[#15120a] shadow-lg shadow-amber-500/10" aria-hidden="true">
                            ▣
                        </span>
                        <span className="truncate">{t("nav.brand")}</span>
                    </NavLink>

                    <div className="hidden items-center gap-1 md:flex">
                        <NavLink to="/explore/trending" className={linkClass}>{t("nav.discover")}</NavLink>
                        <NavLink to="/explore/movie" className={linkClass}>{t("nav.movies")}</NavLink>
                        <NavLink to="/explore/tv" className={linkClass}>{t("nav.series")}</NavLink>
                        <NavLink to="/watch" className={linkClass}>{t("nav.watch")}</NavLink>
                        <NavLink to="/watchlist" className={linkClass}>
                            {t("nav.list")}
                            {favorites.length > 0 && (
                                <span className="ml-2 rounded-full bg-amber-300/15 px-2 py-0.5 text-xs text-amber-200">
                                    {favorites.length}
                                </span>
                            )}
                        </NavLink>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                    <div role="group" aria-label={t("nav.language")} className="flex rounded-full border border-white/10 bg-white/5 p-0.5">
                        {["en", "ru"].map((option) => (
                            <button
                                key={option}
                                type="button"
                                lang={option}
                                aria-pressed={language === option}
                                onClick={() => setLanguage(option)}
                                className={`rounded-full px-2 py-1 text-[10px] font-bold transition-colors sm:px-2.5 sm:text-xs ${language === option ? "bg-amber-300 text-[#15120a]" : "text-light-200 hover:text-white"}`}
                            >
                                {option.toUpperCase()}
                            </button>
                        ))}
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
                                        {t("nav.signOut")}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <NavLink to="/login" className="rounded-full bg-white px-3 py-2 text-xs font-bold text-[#11131a] transition hover:bg-amber-200 sm:px-4 sm:text-sm">
                            {t("nav.signIn")}
                        </NavLink>
                    )}
                    </div>
                </nav>
                {authError && (
                    <p role="alert" className="mx-auto mt-2 max-w-7xl text-right text-sm text-red-400">{authError}</p>
                )}
            </header>

            <nav aria-label={t("nav.mobile")} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/10 bg-[#0c0d13]/95 px-3 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur-xl md:hidden">
                {[
                    { to: "/", label: t("nav.home"), icon: "⌂", end: true },
                    { to: "/explore/trending", label: t("nav.discover"), icon: "⌕" },
                    { to: "/watch", label: t("nav.watch"), icon: "▶" },
                    { to: "/watchlist", label: t("nav.list"), icon: "♡" },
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