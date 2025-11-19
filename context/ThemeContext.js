import React, { createContext, useState, useEffect } from "react";
import { Appearance } from "react-native";
import { theme } from "../theme/theme";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = Appearance.getColorScheme();
  
  const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === "dark");
  const [useSystemTheme, setUseSystemTheme] = useState(true);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      if (useSystemTheme) {
        setIsDarkMode(colorScheme === "dark");
      }
    });
    return () => sub.remove();
  }, [useSystemTheme]);

  const toggleDarkMode = () => {
    setUseSystemTheme(false);
    setIsDarkMode(!isDarkMode);
  };

  const colors = isDarkMode ? theme.dark : theme.light;

  return (
    <ThemeContext.Provider 
      value={{ 
        isDarkMode, 
        setIsDarkMode, 
        colors, 
        toggleDarkMode,
        useSystemTheme,
        setUseSystemTheme 
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
