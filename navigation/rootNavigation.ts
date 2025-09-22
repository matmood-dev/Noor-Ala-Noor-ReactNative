// navigation/rootNavigation.ts
import { createNavigationContainerRef } from "@react-navigation/native";
import type { RootStackParamList } from "../types/navigation";

export const rootNavigationRef =
  createNavigationContainerRef<RootStackParamList>();

export function rootNavigate<Name extends keyof RootStackParamList>(
  ...args: undefined extends RootStackParamList[Name]
    ? [name: Name, params?: RootStackParamList[Name]]
    : [name: Name, params: RootStackParamList[Name]]
) {
  if (rootNavigationRef.isReady()) {
    rootNavigationRef.navigate(...(args as any));
  }
}
