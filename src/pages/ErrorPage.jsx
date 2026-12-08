import { Link } from "react-router-dom";
import { useLanguage } from "../context/language-context.js";

const ErrorPage = () => {
  const { t } = useLanguage();
  return (
    <>
    <div className='text-white bg-primary flex-c-c flex-col'>
      <h2>404</h2>
      <p>{t("error.notFound")}</p>
    </div>
      <Link to={'/'} className='text-white underline mt-4 flex-c-c'>
        {t("nav.home")}
      </Link>
    </>
  )
}
export default ErrorPage