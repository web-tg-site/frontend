import { useSyncExternalStore } from "react";

const CONSENT_KEY = "sway_cookie_consent";
const CONSENT_EVENT = "sway-cookie-consent";

/** loading — сервер ещё не знает ответ; none — посетитель не выбрал. */
export type CookieConsent = "loading" | "none" | "accepted" | "declined";

export const getCookieConsent = (): CookieConsent => {
    try {
        const value = localStorage.getItem(CONSENT_KEY);
        if (value === "true") return "accepted";
        if (value === "false") return "declined";
    } catch {
        // Хранилище закрыто настройками браузера: считаем, что выбора нет
    }
    return "none";
};

export const saveCookieConsent = (accepted: boolean) => {
    try {
        localStorage.setItem(CONSENT_KEY, String(accepted));
    } catch {
        // Не запомнится, но баннер закроется
    }
    window.dispatchEvent(new Event(CONSENT_EVENT));
};

const subscribe = (callback: () => void) => {
    window.addEventListener(CONSENT_EVENT, callback);
    return () => window.removeEventListener(CONSENT_EVENT, callback);
};

export const useCookieConsent = () =>
    useSyncExternalStore<CookieConsent>(
        subscribe,
        getCookieConsent,
        () => "loading",
    );
