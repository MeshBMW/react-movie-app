import { useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { useLanguage } from "../context/language-context.js";

export default function VerificationNotice() {
  const { user, emailVerified, resendVerificationEmail } = useAuth();
  const { t } = useLanguage();
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState("");

  if (!user || emailVerified) return null;

  const handleResend = async () => {
    setIsSending(true);
    setFeedback("");
    try {
      await resendVerificationEmail();
      setFeedback("success");
    } catch {
      setFeedback("error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <aside className="border-b border-amber-300/20 bg-amber-300/10 px-4 py-3 text-white sm:px-8" aria-live="polite">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">{t("verification.noticeTitle")}</p>
          <p className="text-sm text-light-200">{t("verification.noticeDescription")}</p>
          <p className="mt-1 text-xs text-light-200">{t("verification.clientSideNote")}</p>
          {feedback && (
            <p role={feedback === "error" ? "alert" : "status"} className="mt-1 text-sm">
              {t(feedback === "error" ? "verification.resendError" : "verification.resendSuccess")}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            disabled={isSending}
            onClick={handleResend}
            className="rounded-lg bg-amber-300 px-3 py-2 text-sm font-bold text-[#15120a] hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSending ? t("verification.resending") : t("verification.resend")}
          </button>
        </div>
      </div>
    </aside>
  );
}
