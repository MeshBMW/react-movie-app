import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import 'tailwindcss'
import {BrowserRouter} from "react-router-dom";
import {FavoritesProvider} from "./utils/FavoritesContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx";

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <LanguageProvider>
        <FavoritesProvider>
          <App />
        </FavoritesProvider>
      </LanguageProvider>
    </AuthProvider>
  </BrowserRouter>
)