import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useLanguage } from "../context/language-context.js";

function LoginPage() {
    const { login } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage("");
        setIsSubmitting(true);

        try {
            await login(email, password);
            navigate(location.state?.from?.pathname || "/", { replace: true });
        } catch {
            setErrorMessage(t("auth.signInError"));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-primary px-4 py-12 text-white">
            <section className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
                <h1 className="!mx-0 !max-w-none !text-left text-3xl font-bold">
                    {t("auth.welcome")}
                </h1>
                <p className="mt-2 text-light-200">{t("auth.signInDescription")}</p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="email" className="mb-1 block text-sm text-light-200">
                            {t("auth.email")}
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-white focus:border-violet-400"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-1 block text-sm text-light-200">
                            {t("auth.password")}
                        </label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-white focus:border-violet-400"
                        />
                    </div>

                    {errorMessage && (
                        <p role="alert" className="text-sm text-red-400">
                            {errorMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? t("auth.signingIn") : t("nav.signIn")}
                    </button>
                </form>

                <p className="mt-5 text-sm text-light-200">
                    {t("auth.noAccount")}{" "}
                    <Link to="/register" className="text-violet-300 hover:text-white">
                        {t("auth.createOne")}
                    </Link>
                </p>
            </section>
        </main>
    );
}

export default LoginPage;