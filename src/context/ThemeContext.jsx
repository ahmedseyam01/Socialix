import { useState, useEffect } from "react";
import { ThemeContext } from "./contexts";
import { local } from "../utils/storage";

const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

export default function ThemeContextProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = local.getText("theme");
    return savedTheme ? savedTheme === "dark" : prefersDark();
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    local.setText("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  return <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>{children}</ThemeContext.Provider>;
}
