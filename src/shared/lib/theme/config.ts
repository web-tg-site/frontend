import type { Theme } from "./types";

/**
 * RU: Ключ localStorage, в котором хранится выбранная тема.
 * EN: localStorage key for the selected theme.
 */
export const THEME_STORAGE_KEY = "sway-admin-theme";

/**
 * RU: Событие, которым оповещаются подписчики о смене темы.
 * EN: Window event dispatched when the theme changes.
 */
export const THEME_CHANGE_EVENT = "sway-admin-theme-change";

/**
 * RU: Доступные темы в порядке отображения в переключателе.
 * EN: Available themes in switcher order.
 */
export const THEMES: { value: Theme; label: string }[] = [
    { value: "light", label: "Светлая тема" },
    { value: "dark", label: "Тёмная тема" },
];

/**
 * RU: Скрипт, который ставит сохранённую тему до первой отрисовки (без мигания).
 * EN: Inline script that applies the stored theme before first paint.
 */
export const THEME_BOOTSTRAP_SCRIPT = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t}catch(e){}`;
