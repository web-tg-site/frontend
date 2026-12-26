"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/shared/utils";
import {
    TOAST_DEFAULT_DURATION,
    TOAST_MAX_VISIBLE,
    TOAST_MOTION,
    TOAST_TONE_STYLES,
} from "./config";
import { ToastContext } from "./toast-context";
import type { ToastItem, ToastOptions } from "./types";

/**
 * RU: Провайдер всплывающих уведомлений (снизу по центру, стиль OVEL CRM — не перекрывают липкие панели справа).
 * EN: Toast notifications provider (bottom-center, OVEL CRM style).
 */
export const ToastProvider = ({ children }: { children: ReactNode }) => {
    const [items, setItems] = useState<ToastItem[]>([]);
    const nextId = useRef(1);

    const dismiss = useCallback((id: number) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const toast = useCallback(
        ({
            message,
            tone = "info",
            duration = TOAST_DEFAULT_DURATION,
        }: ToastOptions) => {
            const id = nextId.current++;

            setItems((prev) =>
                [...prev, { id, message, tone, duration }].slice(
                    -TOAST_MAX_VISIBLE,
                ),
            );
            window.setTimeout(() => dismiss(id), duration);
        },
        [dismiss],
    );

    const value = useMemo(
        () => ({
            toast,
            error: (message: ReactNode) => toast({ message, tone: "error" }),
            success: (message: ReactNode) =>
                toast({ message, tone: "success" }),
        }),
        [toast],
    );

    return (
        <ToastContext.Provider value={value}>
            {children}

            <div
                aria-live="polite"
                className="pointer-events-none fixed bottom-6 left-1/2 z-[10000] flex w-full max-w-[420px] -translate-x-1/2 flex-col items-center gap-2"
            >
                <AnimatePresence initial={false}>
                    {items.map((item) => {
                        const { Icon, icon } = TOAST_TONE_STYLES[item.tone];

                        return (
                            <motion.div
                                key={item.id}
                                layout
                                role={
                                    item.tone === "error" ? "alert" : "status"
                                }
                                {...TOAST_MOTION}
                                className="pointer-events-auto flex w-full items-start gap-3 rounded-[18px] border border-line-soft bg-card px-4 py-3.5 text-sm text-ink shadow-float"
                            >
                                <Icon
                                    className={cn(
                                        "mt-0.5 size-[18px] shrink-0",
                                        icon,
                                    )}
                                />
                                <div className="min-w-0 flex-1 leading-[1.4] font-medium break-words">
                                    {item.message}
                                </div>
                                <button
                                    type="button"
                                    aria-label="Закрыть уведомление"
                                    onClick={() => dismiss(item.id)}
                                    className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                                >
                                    <X size={14} />
                                </button>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};
