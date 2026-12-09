import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import HomePage from "./pages/HomePage.jsx";
import ExplorePage from "./pages/ExplorePage.jsx";
import ErrorPage from "./pages/ErrorPage.jsx";
import WatchlistPage from "./pages/WatchlistPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx";
import WatchPage from "./pages/WatchPage.jsx";
import TitleWatchPage from "./pages/TitleWatchPage.jsx";
import PersonPage from "./pages/PersonPage.jsx";
import AppLayout from "./components/AppLayout.jsx";

function LegacyMediaRedirect({ mediaType }) {
  const { id } = useParams();
  return <Navigate to={`/watch/${mediaType}/${id}`} replace />;
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore/:type" element={<ExplorePage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="/watch" element={<WatchPage />} />
        <Route path="/watch/:mediaType/:mediaId" element={<TitleWatchPage />} />
        <Route path="/person/:personId" element={<PersonPage />} />
        <Route path="/movie/:id" element={<LegacyMediaRedirect mediaType="movie" />} />
        <Route path="/tv/:id" element={<LegacyMediaRedirect mediaType="tv" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="*" element={<ErrorPage />} />
      </Route>
    </Routes>
  )
}
export default App