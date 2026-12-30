"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/shared/utils";
import { AdminFormError } from "./form/admin-form-error";
import { AdminButton } from "./admin-button";

interface AdminModalProps {
    isOpen: boolean;
    title: string;
    children: React.ReactNode;
    error?: string | null;
    loading?: boolean;
    confirmText?: string;
    showConfirmButton?: boolean;
    /**
     * RU: Ширина панели: default — короткие формы, wide — предпросмотр и большие блоки.
     * EN: Panel width: default for short forms, wide for previews.
     */
    size?: "default" | "wide";
    onConfirm: () => void;
    onClose: () => void;
}

/**
 * RU: Модальное окно админки для коротких форм — боковая панель справа, как диалоги OVEL CRM.
 * EN: Admin modal for short forms that do not deserve a dedicated page.
 */
export const AdminModal = ({
    isOpen,
    title,
    children,
    error,
    loading,
    confirmText = "Сохранить",
    showConfirmButton = true,
    size = "default",
    onConfirm,
    onClose,
}: AdminModalProps) => {
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex justify-end">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.26 }}
                        onClick={onClose}
                        className="absolute inset-0 cursor-pointer bg-overlay backdrop-blur-[2px]"
                    />

                    <motion.div
                        role="dialog"
                        onKeyDown={(event) => {
                            // Enter в поле формы = кнопка подтверждения,
                            // в многострочном поле — Ctrl/⌘ + Enter
                            if (
                                event.key !== "Enter" ||
                                event.shiftKey ||
                                event.nativeEvent.isComposing ||
                                !showConfirmButton ||
                                loading
                            )
                                return;
                            const target = event.target as HTMLElement;
                            const isTextarea = target.tagName === "TEXTAREA";
                            if (target.tagName !== "INPUT" && !isTextarea)
                                return;
                            if (isTextarea && !(event.metaKey || event.ctrlKey))
                                return;
                            // Открытый список выбора: Enter выбирает пункт
                            if (target.getAttribute("aria-expanded") === "true")
                                return;
                            const type = (target as HTMLInputElement).type;
                            if (type === "checkbox" || type === "radio") return;
                            event.preventDefault();
                            onConfirm();
                        }}
                        aria-modal="true"
                        aria-label={title}
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        transition={{
                            duration: 0.42,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className={cn(
                            "relative flex h-full w-full cursor-default flex-col rounded-l-[28px] bg-card text-ink shadow-[-20px_0_60px_rgb(0_0_0/0.12)]",
                            size === "wide" ? "max-w-[920px]" : "max-w-[560px]",
                        )}
                    >
                        <div className="flex items-center justify-between gap-4 border-b border-line px-7 py-5">
                            <h3 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">
                                {title}
                            </h3>

                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Закрыть"
                                className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-surface-2 text-muted transition duration-200 hover:bg-ink hover:text-on-ink active:scale-92"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="custom-scrollbar flex-1 overflow-y-auto px-7 py-6">
                            {error && (
                                <div className="mb-4">
                                    <AdminFormError error={error} />
                                </div>
                            )}

                            <div className="flex flex-col gap-3">
                                {children}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 border-t border-line px-7 py-5">
                            <AdminButton
                                variant="secondary"
                                disabled={loading}
                                onClick={onClose}
                            >
                                {showConfirmButton ? "Отмена" : "Закрыть"}
                            </AdminButton>

                            {showConfirmButton && (
                                <AdminButton
                                    loading={loading}
                                    disabled={loading}
                                    onClick={onConfirm}
                                >
                                    {confirmText}
                                </AdminButton>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
