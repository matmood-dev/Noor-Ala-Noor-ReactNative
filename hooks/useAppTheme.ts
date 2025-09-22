import { useTheme } from "@react-navigation/native";
import type { ExtendedTheme } from "../types/theme";

export const useAppTheme = () => useTheme() as ExtendedTheme;
