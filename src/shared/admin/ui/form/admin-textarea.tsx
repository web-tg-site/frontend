import { forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/shared/utils";
import { AdminTextareaProps } from "../../types/admin-textarea.props";

/**
 * RU: Многострочное поле ввода админки. Варианты: standard, alternative.
 * RU: Поддерживает ошибку и ref. Кастомный скроллбар.
 * EN: Admin multiline textarea. Variants: standard, alternative.
 * EN: Supports error state, ref forwarding, and custom scrollbar styling.
 */
export const AdminTextarea = forwardRef<
    HTMLTextAreaElement,
    AdminTextareaProps
>(({ className, error, variant = "standard", ...props }, ref) => {
    return (
        <div className="w-full flex flex-col">
            <div className="relative w-full">
                <textarea
                    ref={ref}
                    className={cn(
                        // ==========================================
                        // 1. БАЗОВЫЕ СТИЛИ
                        // ==========================================
                        "w-full outline-none transition-all duration-300",
                        "text-ink placeholder:text-subtle font-medium",
                        "text-sm lg:text-base",
                        "caret-accent",

                        // Стилизация скроллбара
                        "custom-scrollbar resize-none", // Убираем дефолтную растягивалку, добавляем кастомный скролл

                        // Отступы
                        "pl-4 py-3 lg:pl-5 lg:py-3.5 pr-4 lg:pr-5",
                        "min-h-[120px]", // Минимальная высота по умолчанию

                        // ==========================================
                        // 2. ВАРИАНТЫ (VARIANTS) - те же, что у Input
                        // ==========================================

                        // --- STANDARD ---
                        variant === "standard" && [
                            "bg-surface-2 border border-transparent rounded-xl",
                            "hover:border-line hover:bg-surface-3",
                            "focus:border-ink focus:bg-card focus:ring-4 focus:ring-ink/8",
                        ],

                        // --- ALTERNATIVE ---
                        variant === "alternative" && [
                            "bg-card border border-line-soft rounded-[16px]",
                            "hover:border-line",
                            "focus:border-ink focus:bg-card focus:ring-4 focus:ring-ink/8",
                        ],

                        // ==========================================
                        // 3. СОСТОЯНИЕ ОШИБКИ
                        // ==========================================
                        error &&
                            "border-danger/40 text-danger placeholder:text-danger/60 bg-danger-soft focus:border-danger/60",

                        className,
                    )}
                    {...props}
                />
            </div>

            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ height: 0, opacity: 0, y: -5 }}
                        animate={{ height: "auto", opacity: 1, y: 0 }}
                        exit={{ height: 0, opacity: 0, y: -5 }}
                        transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                            mass: 1,
                        }}
                        className="overflow-hidden"
                    >
                        <p className="pt-1.5 text-xs text-danger font-medium ml-1 px-4">
                            {error}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
});

AdminTextarea.displayName = "AdminTextarea";
