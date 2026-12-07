import { Route, Routes, useLocation } from 'react-router-dom'
import MovieDetails from './pages/MovieDetails.jsx'
import HomePage from "./pages/HomePage.jsx";
import ExplorePage from "./pages/ExplorePage.jsx";
import ErrorPage from "./pages/ErrorPage.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

function App() {
  const location = useLocation();
  const backgroundLocation = location.state?.backgroundLocation;

  return (
      <AuthProvider>
    <Routes location={backgroundLocation || location}>
      <Route path="/" element={<HomePage />} />
      <Route path="/explore/:type" element={<ExplorePage />} />
      <Route path="*" element={<ErrorPage />} />
      <Route path="/movie/:id" element={<MovieDetails mediaType="movie" />} />
      <Route path="/tv/:id" element={<MovieDetails mediaType="tv" />} />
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