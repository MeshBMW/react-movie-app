import { Route, Routes, useLocation } from 'react-router-dom'
import MovieDetails from './pages/MovieDetails.jsx'
import HomePage from "./pages/HomePage.jsx";
import ExplorePage from "./pages/ExplorePage.jsx";
import ErrorPage from "./pages/ErrorPage.jsx";
import WatchlistPage from "./pages/WatchlistPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import AppLayout from "./components/AppLayout.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

function App() {
  const location = useLocation();
  const backgroundLocation = location.state?.backgroundLocation;

  return (
      <AuthProvider>
    <Routes location={backgroundLocation || location}>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore/:type" element={<ExplorePage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="/movie/:id" element={<MovieDetails mediaType="movie" />} />
        <Route path="/tv/:id" element={<MovieDetails mediaType="tv" />} />
        <Route path="*" element={<ErrorPage />} />
        <Route path="/login" element={<LoginPage/> }/>
        <Route path="/register" element={<RegisterPage />} />
      </Route>
    </Routes>

    {backgroundLocation && (
    <Routes>
      <Route path="/movie/:id" element={<MovieDetails mediaType="movie" isModal/>} />
      <Route path="/tv/:id" element={<MovieDetails mediaType="tv" isModal/>} />
    </Routes>
    )}
    </AuthProvider>
  )
}
export default App