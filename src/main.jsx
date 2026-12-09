import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import 'tailwindcss'
import {BrowserRouter} from "react-router-dom";
import {FavoritesProvider} from "./utils/FavoritesContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import { RegionProvider } from "./context/RegionContext.jsx";

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <LanguageProvider>
        <RegionProvider>
          <FavoritesProvider>
            <App />
          </FavoritesProvider>
        </RegionProvider>
      </LanguageProvider>
    </AuthProvider>
  </BrowserRouter>
)