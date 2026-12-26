import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ToastTone } from "./types";

/** RU: Время показа уведомления по умолчанию. EN: Default toast duration. */
export const TOAST_DEFAULT_DURATION = 4500;

/** RU: Сколько уведомлений видно одновременно. EN: Max visible toasts. */
export const TOAST_MAX_VISIBLE = 4;

export const TOAST_TONE_STYLES = {
    success: { Icon: CircleCheck, icon: "text-positive" },
    error: { Icon: CircleAlert, icon: "text-danger" },
    info: { Icon: Info, icon: "text-accent" },
} as const satisfies Record<ToastTone, unknown>;

export const TOAST_MOTION = {
    initial: { opacity: 0, y: 16, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 8, scale: 0.97 },
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
} as const;
