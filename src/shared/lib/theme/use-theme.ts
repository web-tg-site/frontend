import { useSyncExternalStore } from "react";
import {
    getServerThemeSnapshot,
    getThemeSnapshot,
    subscribeToTheme,
} from "./theme-store";

/**
 * RU: Хук текущей темы админки.
 * EN: Hook returning the current admin theme.
 */
export const useTheme = () =>
    useSyncExternalStore(
        subscribeToTheme,
        getThemeSnapshot,
        getServerThemeSnapshot,
    );
