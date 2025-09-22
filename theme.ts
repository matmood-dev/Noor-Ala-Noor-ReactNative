import { DefaultTheme, DarkTheme, Theme } from "@react-navigation/native";
import { ExtendedTheme } from "./types/theme";

export const LightAppTheme: ExtendedTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#f8faf9",       // off-white with green tint
    text: "#1c1917",            // almost black
    primary: "#16a34a",         // vibrant green
    card: "#ffffff",            // white
    border: "#d1d5db",          // light gray
    notification: "#16a34a",    // match primary

    // Extended colors
    textSecondary: "#4b5563",   // gray
    gradient: ["#f0fdf4", "#dcfce7"] as const, // light green gradient
  },
};


export const DarkAppTheme: ExtendedTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#1a1a1a",     // deep warm black
    text: "#f5f5f0",           // warm off-white
    primary: "#22c55e",        // vibrant green (matches light theme)
    card: "#2d2d2d",           // warm dark gray
    border: "#444444",         // medium warm gray
    notification: "#22c55e",   // match primary

    // Extended colors
    textSecondary: "#aaaaaa",  // muted warm gray
    gradient: ["#2d2d2d", "#1a1a1a"] as const, // warm gray gradient
  },
};