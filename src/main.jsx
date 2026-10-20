import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { HeroUIProvider } from "@heroui/react";
import AuthContextProvider from "./context/AuthContext";
import ThemeContextProvider from "./context/ThemeContext";
import BookmarksContextProvider from "./context/BookmarksContext";
import ToastProvider from "./components/ui/ToastProvider";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeContextProvider>
      <AuthContextProvider>
        <BookmarksContextProvider>
          <HeroUIProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </HeroUIProvider>
        </BookmarksContextProvider>
      </AuthContextProvider>
    </ThemeContextProvider>
  </StrictMode>
);
