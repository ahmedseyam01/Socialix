import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { HeroUIProvider } from "@heroui/react";
import CounterContextProvider from "./Context/CounterContext.jsx";
import AuthContextProvider from "./Context/AuthContext.jsx";
import ThemeContextProvider from "./Context/ThemeContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeContextProvider>
      <AuthContextProvider>
        <HeroUIProvider>
          <App />
        </HeroUIProvider>
      </AuthContextProvider>
    </ThemeContextProvider>
  </StrictMode>
);
