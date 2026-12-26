"use client";

import { createContext, useContext } from "react";
import type { ToastContextValue } from "./types";

export const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * RU: Хук уведомлений админки: `const toast = useToast(); toast.error("...")`.
 * EN: Admin toast hook.
 */
export const useToast = (): ToastContextValue => {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }

    return context;
};
