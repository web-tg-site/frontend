import { THEME_CHANGE_EVENT, THEME_STORAGE_KEY } from "./config";
import type { Theme } from "./types";

/**
 * RU: Текущая тема из атрибута data-theme на <html>.
 * EN: Reads the current theme from the <html> data-theme attribute.
 */
export const getThemeSnapshot = (): Theme =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";

/**
 * RU: На сервере тема неизвестна — рендерим светлую.
 * EN: Server snapshot: the theme is unknown, render light.
 */
export const getServerThemeSnapshot = (): Theme => "light";

/**
 * RU: Подписка на смену темы (для useSyncExternalStore).
 * EN: Subscribes to theme changes (for useSyncExternalStore).
 */
export const subscribeToTheme = (callback: () => void) => {
    window.addEventListener(THEME_CHANGE_EVENT, callback);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, callback);
};

const applyTheme = (theme: Theme) => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;

    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // RU: Тема применится, просто не запомнится.
    }

    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
};

/**
 * RU: Меняет тему «волной» из точки нажатия (View Transitions), как в OVEL CRM.
 * RU: Без поддержки API или при reduced motion — меняет мгновенно.
 * EN: Switches the theme with a circular reveal from the click point.
 */
export const switchTheme = (next: Theme, origin?: { x: number; y: number }) => {
    const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!document.startViewTransition || reduced || !origin) {
        applyTheme(next);
        return;
    }

    const radius = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x),
        Math.max(origin.y, window.innerHeight - origin.y),
    );
    const transition = document.startViewTransition(() => applyTheme(next));

    transition.ready.then(() => {
        document.documentElement.animate(
            {
                clipPath: [
                    `circle(0px at ${origin.x}px ${origin.y}px)`,
                    `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
                ],
            },
            {
                duration: 650,
                easing: "cubic-bezier(0.65, 0, 0.35, 1)",
                pseudoElement: "::view-transition-new(root)",
            },
        );
    });
};
