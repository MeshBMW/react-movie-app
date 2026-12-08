import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useLanguage } from "../context/language-context.js";

function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const { completeEmailVerification } = useAuth();
  const { t } = useLanguage();
  const [status, setStatus] = useState("loading");

  const userId = searchParams.get("userId");
  const secret = searchParams.get("secret");

  useEffect(() => {
    let active = true;
    if (!userId || !secret) {
      return () => {
        active = false;
      };
    }

    window.history.replaceState(window.history.state, "", window.location.pathname);
    completeEmailVerification(userId, secret)
      .then(() => {
        if (active) setStatus("success");
      })
      .catch(() => {
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [completeEmailVerification, userId, secret]);

  const displayStatus = !userId || !secret ? "missing" : status;
  const messages = {
    loading: t("verification.processing"),
    success: t("verification.success"),
    missing: t("verification.missingParameters"),
    error: t("verification.failed"),
  };
  const successful = displayStatus === "success";

  return (
    <main className="min-h-screen bg-primary px-4 py-12 text-white">
      <section className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <h1 className="!mx-0 !max-w-none !text-left text-3xl font-bold">
          {t("verification.title")}
        </h1>
        <p
          role={displayStatus === "error" || displayStatus === "missing" ? "alert" : "status"}
          className={`mt-4 ${successful ? "text-emerald-300" : displayStatus === "error" || displayStatus === "missing" ? "text-red-300" : "text-light-200"}`}
        >
          {messages[displayStatus]}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/login" className="rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white hover:bg-violet-500">
            {t("verification.signIn")}
          </Link>
          <Link to="/" className="rounded-lg border border-white/15 px-4 py-2 font-semibold text-white hover:bg-white/10">
            {t("nav.home")}
          </Link>
        </div>
      </section>
    </main>
  );
}
export default VerifyEmailPage;