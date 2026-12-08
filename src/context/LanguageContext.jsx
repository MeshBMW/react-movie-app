import { useEffect, useMemo, useState } from "react";
import { LanguageContext } from "./language-context.js";

const translations = {
  en: {
    "nav.main": "Main navigation", "nav.mobile": "Mobile navigation", "nav.brand": "TRAILER FINDER",
    "nav.discover": "Discover", "nav.movies": "Movies", "nav.series": "Series", "nav.list": "My list",
    "nav.home": "Home", "nav.signIn": "Sign in", "nav.signOut": "Sign out",
    "nav.logoutError": "Unable to log out. Please try again.", "nav.language": "Language",
    "home.eyebrow": "Your next great story starts here", "home.title": "Find something",
    "home.titleAccent": "worth watching.", "home.description": "Explore films and series, discover your next favorite, and keep everything you love in one place.",
    "home.trendingToday": "Trending today", "home.comingSoon": "Coming soon", "home.film": "Film",
    "home.exploreTitle": "Explore title", "home.trending": "Trending Now", "home.topRated": "Top Rated Movies",
    "home.horror": "Horror Movies You Might Like", "home.popularTv": "Popular TV Shows",
    "search.placeholder": "Search movies, shows, and more", "search.label": "Search movies and TV shows",
    "search.clear": "Clear search", "search.searching": "Searching titles…", "search.results": "Search results",
    "search.notFound": "Not found: '{query}'", "search.error": "Failed to search. Please try again later.",
    "trending.title": "Trends", "trending.empty": "No trending movies found.",
    "common.error": "Failed to load. Please try again later.", "common.loading": "Loading titles…",
    "common.title": "title", "common.titles": "titles", "common.loaded": "loaded",
    "common.na": "N/A",
    "common.empty": "Nothing to show yet", "common.tryFilters": "Try a different genre or year, or clear your filters.",
    "common.caughtUp": "You’re all caught up.", "common.scrollLeft": "Scroll left", "common.scrollRight": "Scroll right",
    "explore.discover": "Discover", "explore.description": "Find your next favorite across films and series.",
    "explore.forYou": "For you", "explore.loading": "Loading titles…", "explore.genre": "Genre",
    "explore.filterGenre": "Filter by genre", "explore.allGenres": "All genres", "explore.year": "Release year",
    "explore.filterYear": "Filter by release year", "explore.anyYear": "Any year", "explore.clear": "Clear filters",
    "explore.categories": "Browse categories",
    "watchlist.title": "My Watchlist", "watchlist.saved": "saved", "watchlist.all": "All",
    "watchlist.movies": "Movies", "watchlist.tv": "TV Shows", "watchlist.loading": "Loading your watchlist…",
    "watchlist.empty": "Your watchlist is empty", "watchlist.emptyHelp": "Save a movie or show and it will appear here.",
    "watchlist.browse": "Browse titles", "favorite.remove": "Remove from favorites", "favorite.add": "Add to favorites",
    "favorite.removeList": "Remove from Watchlist", "favorite.addList": "Add to Watchlist",
    "favorite.inList": "♥ In my list", "favorite.addMyList": "＋ Add to my list",
    "favorite.error": "Could not update your watchlist.",
    "auth.welcome": "Welcome back", "auth.signInDescription": "Sign in to your account.", "auth.email": "Email",
    "auth.password": "Password", "auth.signingIn": "Signing in…", "auth.noAccount": "Don’t have an account?",
    "auth.createOne": "Create one", "auth.createAccount": "Create account",
    "auth.registerDescription": "Save your favorite movies and shows.", "auth.name": "Name",
    "auth.confirmPassword": "Confirm password", "auth.passwordMismatch": "Passwords do not match.",
    "auth.creatingAccount": "Creating account…", "auth.haveAccount": "Already have an account?",
    "auth.createError": "Unable to create your account. Please try again.",
    "auth.verificationRequestFailed": "Your account was created, but the verification email could not be sent. Use the notice above to try again.",
    "auth.signInError": "Unable to sign in. Please try again.",
    "verification.title": "Email verification", "verification.noticeTitle": "Verify your email address",
    "verification.noticeDescription": "Your account is signed in, but its email address is not verified. Verify it to manage your account watchlist.",
    "verification.clientSideNote": "This watchlist restriction is enforced in the app UI only; secure backend data access with Appwrite permissions as well.",
    "verification.resend": "Resend email", "verification.resending": "Sending…",
    "verification.resendSuccess": "Verification email sent. Check your inbox.",
    "verification.resendError": "Could not send the verification email. Please try again later.",
    "verification.processing": "Verifying your email address…",
    "verification.success": "Your email address has been verified.",
    "verification.missingParameters": "This verification link is missing the required userId or secret. Request a new email and use its complete link.",
    "verification.failed": "We could not verify this email. The link may be invalid, expired, or already used. Request a new email and try again.",
    "verification.signIn": "Go to sign in", "verification.requiredForWatchlist": "Verify your email to manage your account watchlist.",
    "detail.watchTrailer": "Watch trailer", "detail.closeTrailer": "Close trailer", "detail.playTrailer": "Play trailer for {title}",
    "detail.overview": "Overview", "detail.noOverview": "No overview is available for this title yet.",
    "detail.directedBy": "Directed by", "detail.share": "Share title", "detail.linkCopied": "Link copied.",
    "detail.shareUnavailable": "Sharing isn’t available here. Copy the page link from your browser.",
    "detail.similarShows": "Similar shows", "detail.moreLikeThis": "More like this", "detail.atGlance": "At a glance",
    "detail.details": "Details", "detail.status": "Status", "detail.firstAired": "First aired",
    "detail.statusReleased": "Released", "detail.statusInProduction": "In production", "detail.statusPostProduction": "Post production",
    "detail.statusPlanned": "Planned", "detail.statusRumored": "Rumored", "detail.statusCanceled": "Canceled", "detail.statusEnded": "Ended",
    "detail.statusReturning": "Returning series",
    "detail.releaseDate": "Release date", "detail.countries": "Countries", "detail.language": "Language",
    "detail.seasons": "Seasons", "detail.episodes": "Episodes", "detail.networks": "Networks",
    "detail.budget": "Budget", "detail.revenue": "Revenue", "detail.tagline": "Tagline", "detail.production": "Production",
    "detail.castEyebrow": "Meet the cast", "detail.cast": "Cast & crew", "detail.people": "people",
    "detail.close": "Close details", "detail.error": "Failed to load details. Please try again later.",
    "detail.film": "Film", "detail.series": "Series",
    "detail.loading": "Loading details…", "trending.fallbackAlt": "Trending movie",
    "detail.backdropAlt": "{title} backdrop", "detail.posterAlt": "{title} poster",
    "error.notFound": "Page not found."
  },
  ru: {
    "nav.main": "Главная навигация", "nav.mobile": "Мобильная навигация", "nav.brand": "ПОИСК ТРЕЙЛЕРОВ",
    "nav.discover": "Обзор", "nav.movies": "Фильмы", "nav.series": "Сериалы", "nav.list": "Мой список",
    "nav.home": "Главная", "nav.signIn": "Войти", "nav.signOut": "Выйти",
    "nav.logoutError": "Не удалось выйти. Попробуйте ещё раз.", "nav.language": "Язык",
    "home.eyebrow": "Ваша следующая любимая история начинается здесь", "home.title": "Найдите",
    "home.titleAccent": "что посмотреть.", "home.description": "Исследуйте фильмы и сериалы, находите новое любимое и собирайте всё интересное в одном месте.",
    "home.trendingToday": "В тренде сегодня", "home.comingSoon": "Скоро", "home.film": "Фильм",
    "home.exploreTitle": "Подробнее", "home.trending": "Сейчас в тренде", "home.topRated": "Лучшие фильмы",
    "home.horror": "Фильмы ужасов для вас", "home.popularTv": "Популярные сериалы",
    "search.placeholder": "Поиск фильмов, сериалов и другого", "search.label": "Поиск фильмов и сериалов",
    "search.clear": "Очистить поиск", "search.searching": "Поиск…", "search.results": "Результаты поиска",
    "search.notFound": "Ничего не найдено: «{query}»", "search.error": "Не удалось выполнить поиск. Попробуйте позже.",
    "trending.title": "Популярные запросы", "trending.empty": "Популярные фильмы не найдены.",
    "common.error": "Не удалось загрузить. Попробуйте позже.", "common.loading": "Загрузка…",
    "common.title": "название", "common.titles": "названий", "common.loaded": "загружено",
    "common.na": "Нет данных",
    "common.empty": "Пока здесь ничего нет", "common.tryFilters": "Выберите другой жанр или год либо сбросьте фильтры.",
    "common.caughtUp": "Вы просмотрели всё.", "common.scrollLeft": "Прокрутить влево", "common.scrollRight": "Прокрутить вправо",
    "explore.discover": "Обзор", "explore.description": "Найдите новые любимые фильмы и сериалы.",
    "explore.forYou": "Для вас", "explore.loading": "Загрузка…", "explore.genre": "Жанр",
    "explore.filterGenre": "Фильтр по жанру", "explore.allGenres": "Все жанры", "explore.year": "Год выпуска",
    "explore.filterYear": "Фильтр по году выпуска", "explore.anyYear": "Любой год", "explore.clear": "Сбросить фильтры",
    "explore.categories": "Категории",
    "watchlist.title": "Мой список", "watchlist.saved": "в списке", "watchlist.all": "Все",
    "watchlist.movies": "Фильмы", "watchlist.tv": "Сериалы", "watchlist.loading": "Загрузка вашего списка…",
    "watchlist.empty": "Ваш список пуст", "watchlist.emptyHelp": "Добавьте фильм или сериал, и он появится здесь.",
    "watchlist.browse": "Найти фильмы", "favorite.remove": "Убрать из избранного", "favorite.add": "Добавить в избранное",
    "favorite.removeList": "Убрать из списка", "favorite.addList": "Добавить в список",
    "favorite.inList": "♥ В моём списке", "favorite.addMyList": "＋ В мой список",
    "favorite.error": "Не удалось обновить список.",
    "auth.welcome": "С возвращением", "auth.signInDescription": "Войдите в свой аккаунт.", "auth.email": "Электронная почта",
    "auth.password": "Пароль", "auth.signingIn": "Вход…", "auth.noAccount": "Нет аккаунта?",
    "auth.createOne": "Создать", "auth.createAccount": "Создать аккаунт",
    "auth.registerDescription": "Сохраняйте любимые фильмы и сериалы.", "auth.name": "Имя",
    "auth.confirmPassword": "Подтвердите пароль", "auth.passwordMismatch": "Пароли не совпадают.",
    "auth.creatingAccount": "Создание аккаунта…", "auth.haveAccount": "Уже есть аккаунт?",
    "auth.createError": "Не удалось создать аккаунт. Попробуйте ещё раз.",
    "auth.verificationRequestFailed": "Аккаунт создан, но письмо для подтверждения не отправлено. Попробуйте ещё раз с помощью уведомления выше.",
    "auth.signInError": "Не удалось войти. Попробуйте ещё раз.",
    "verification.title": "Подтверждение почты", "verification.noticeTitle": "Подтвердите адрес электронной почты",
    "verification.noticeDescription": "Вы вошли в аккаунт, но адрес почты не подтверждён. Подтвердите его, чтобы управлять списком аккаунта.",
    "verification.clientSideNote": "Это ограничение списка действует только в интерфейсе приложения; доступ к данным также нужно защищать разрешениями Appwrite.",
    "verification.resend": "Отправить письмо ещё раз", "verification.resending": "Отправка…",
    "verification.resendSuccess": "Письмо отправлено. Проверьте входящие.",
    "verification.resendError": "Не удалось отправить письмо. Попробуйте ещё раз позже.",
    "verification.processing": "Подтверждаем адрес электронной почты…",
    "verification.success": "Адрес электронной почты подтверждён.",
    "verification.missingParameters": "В ссылке отсутствует обязательный параметр userId или secret. Запросите новое письмо и откройте ссылку целиком.",
    "verification.failed": "Не удалось подтвердить адрес. Возможно, ссылка недействительна, устарела или уже использована. Запросите новое письмо и попробуйте ещё раз.",
    "verification.signIn": "Перейти ко входу", "verification.requiredForWatchlist": "Подтвердите почту, чтобы управлять списком аккаунта.",
    "detail.watchTrailer": "Смотреть трейлер", "detail.closeTrailer": "Закрыть трейлер", "detail.playTrailer": "Воспроизвести трейлер: {title}",
    "detail.overview": "Описание", "detail.noOverview": "Описание этого материала пока недоступно.",
    "detail.directedBy": "Режиссёр:", "detail.share": "Поделиться", "detail.linkCopied": "Ссылка скопирована.",
    "detail.shareUnavailable": "Не удалось поделиться. Скопируйте ссылку на страницу в браузере.",
    "detail.similarShows": "Похожие сериалы", "detail.moreLikeThis": "Похожее", "detail.atGlance": "Кратко",
    "detail.details": "Подробности", "detail.status": "Статус", "detail.firstAired": "Премьера",
    "detail.statusReleased": "Вышел", "detail.statusInProduction": "В производстве", "detail.statusPostProduction": "Постпродакшн",
    "detail.statusPlanned": "Запланирован", "detail.statusRumored": "Слухи", "detail.statusCanceled": "Отменён", "detail.statusEnded": "Завершён",
    "detail.statusReturning": "Выходит",
    "detail.releaseDate": "Дата выхода", "detail.countries": "Страны", "detail.language": "Язык",
    "detail.seasons": "Сезоны", "detail.episodes": "Эпизоды", "detail.networks": "Телеканалы",
    "detail.budget": "Бюджет", "detail.revenue": "Сборы", "detail.tagline": "Слоган", "detail.production": "Производство",
    "detail.castEyebrow": "В ролях", "detail.cast": "Актёры и съёмочная группа", "detail.people": "чел.",
    "detail.close": "Закрыть подробности", "detail.error": "Не удалось загрузить. Попробуйте позже.",
    "detail.film": "Фильм", "detail.series": "Сериал",
    "detail.loading": "Загрузка подробностей…", "trending.fallbackAlt": "Популярный фильм",
    "detail.backdropAlt": "Фон: {title}", "detail.posterAlt": "Постер: {title}",
    "error.notFound": "Страница не найдена."
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem("language") === "ru" ? "ru" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("language", language);
    } catch {
      // The selected language still works for the current session.
    }
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    locale: language === "ru" ? "ru-RU" : "en-US",
    t: (key, values = {}) => {
      const template = translations[language][key] ?? translations.en[key] ?? key;
      return template.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
    }
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
