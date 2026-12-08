import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useLanguage } from "../context/language-context.js";

function RegisterPage() {
    const { register } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage("");

        if (password !== confirmPassword) {
            setErrorMessage(t("auth.passwordMismatch"));
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await register(email, password, name);
            if (!result.verificationSent) {
                setErrorMessage(t("auth.verificationRequestFailed"));
                return;
            }
            navigate(location.state?.from?.pathname || "/", { replace: true });
        } catch {
            setErrorMessage(t("auth.createError"));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-primary px-4 py-12 text-white">
            <section className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
                <h1 className="!mx-0 !max-w-none !text-left text-3xl font-bold">
                    {t("auth.createAccount")}
                </h1>
                <p className="mt-2 text-light-200">{t("auth.registerDescription")}</p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="name" className="mb-1 block text-sm text-light-200">{t("auth.name")}</label>
                        <input
                            id="name"
                            type="text"
                            autoComplete="name"
                            required
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-white focus:border-violet-400"
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className="mb-1 block text-sm text-light-200">{t("auth.email")}</label>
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
                        <label htmlFor="password" className="mb-1 block text-sm text-light-200">{t("auth.password")}</label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            minLength={8}
                            required
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-white focus:border-violet-400"
                        />
                    </div>

                    <div>
                        <label htmlFor="confirm-password" className="mb-1 block text-sm text-light-200">
                            {t("auth.confirmPassword")}
                        </label>
                        <input
                            id="confirm-password"
                            type="password"
                            autoComplete="new-password"
                            minLength={8}
                            required
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-white focus:border-violet-400"
                        />
                    </div>

                    {errorMessage && <p role="alert" className="text-sm text-red-400">{errorMessage}</p>}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? t("auth.creatingAccount") : t("auth.createAccount")}
                    </button>
                </form>

                <p className="mt-5 text-sm text-light-200">
                    {t("auth.haveAccount")}{" "}
                    <Link to="/login" state={location.state} className="text-violet-300 hover:text-white">
                        {t("nav.signIn")}
                    </Link>
                </p>
            </section>
        </main>
    );
}

export default RegisterPage;