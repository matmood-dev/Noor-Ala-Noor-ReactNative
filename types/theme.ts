// src/types/theme.ts
import { Theme } from "@react-navigation/native";

export interface ExtendedTheme extends Theme {
  colors: Theme["colors"] & {
    textSecondary: string;
    gradient: string[];
  };
}
