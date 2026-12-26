import type { ReactNode } from "react";

/** RU: Тон уведомления. EN: Toast tone. */
export type ToastTone = "success" | "error" | "info";

export interface ToastOptions {
    /** RU: Текст уведомления. EN: Toast message. */
    message: ReactNode;
    tone?: ToastTone;
    /** RU: Время показа в мс. EN: Display time in ms. */
    duration?: number;
}

export interface ToastItem extends Required<Omit<ToastOptions, "message">> {
    id: number;
    message: ReactNode;
}

export interface ToastContextValue {
    /** RU: Показать уведомление. EN: Show a toast. */
    toast: (options: ToastOptions) => void;
    /** RU: Короткий вызов для ошибки. EN: Shortcut for an error toast. */
    error: (message: ReactNode) => void;
    /** RU: Короткий вызов для успеха. EN: Shortcut for a success toast. */
    success: (message: ReactNode) => void;
}
