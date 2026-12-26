import { forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/shared/utils";
import { AdminInputProps } from "../../types/admin-input.props";

/**
 * RU: Поле ввода админки. Варианты: standard (светлый фон), alternative (тёмный).
 * RU: Поддерживает иконку справа, ошибку и ref. Стили под тёмную тему.
 * EN: Admin input field. Variants: standard (lighter bg), alternative (darker bg).
 * EN: Supports right-side icon, error state, and ref forwarding.
 */
export const AdminInput = forwardRef<HTMLInputElement, AdminInputProps>(
    (
        { className, error, icon, onIconClick, variant = "standard", ...props },
        ref,
    ) => {
        // 👈 variant по умолчанию 'standard'
        return (
            <div className="w-full flex flex-col">
                <div className="relative w-full">
                    <input
                        ref={ref}
                        className={cn(
                            // ==========================================
                            // 1. БАЗОВЫЕ СТИЛИ (Общие для всех)
                            // ==========================================
                            "w-full outline-none transition-all duration-300",
                            "text-ink placeholder:text-subtle font-medium",
                            "text-sm lg:text-base",
                            "caret-accent",

                            // Отступы (учитываем иконку)
                            "pl-4 py-3 lg:pl-5 lg:py-3.5",
                            icon ? "pr-10 lg:pr-12" : "pr-4 lg:pr-5",

                            // ==========================================
                            // 2. ВАРИАНТЫ (VARIANTS)
                            // ==========================================

                            // --- STANDARD (По умолчанию) ---
                            // Светло-серый фон (#282828), стандартный бордер
                            variant === "standard" && [
                                "bg-surface-2 border border-transparent rounded-xl",
                                "hover:border-line hover:bg-surface-3",
                                "focus:border-ink focus:bg-card focus:ring-4 focus:ring-ink/8",
                                // Autofill: фон как у поля
                                "[&:-webkit-autofill]:shadow-[inset_0_0_0px_1000px_var(--sway-surface-2)]",
                            ],

                            // --- ALTERNATIVE (Как на скрине) ---
                            // Более темный/плоский фон (#1E1E1E), более сильное скругление
                            variant === "alternative" && [
                                "bg-card border border-line-soft rounded-[16px]", // Белое поле для холста/вложенных блоков
                                "hover:border-line",
                                "focus:border-ink focus:bg-card focus:ring-4 focus:ring-ink/8",
                                "[&:-webkit-autofill]:shadow-[inset_0_0_0px_1000px_var(--sway-surface)]",
                            ],

                            // ==========================================
                            // 3. ОБЩИЕ ФИКСЫ АВТОЗАПОЛНЕНИЯ
                            // ==========================================
                            "[&:-webkit-autofill]:[-webkit-text-fill-color:var(--sway-text)]",
                            "[&:-webkit-autofill]:transition-[background-color] [&:-webkit-autofill]:duration-[5000s]",

                            // ==========================================
                            // 4. СОСТОЯНИЕ ОШИБКИ (Перекрывает всё)
                            // ==========================================
                            error &&
                                "border-danger/40 text-danger placeholder:text-danger/60 bg-danger-soft focus:border-danger/60",

                            className,
                        )}
                        {...props}
                    />

                    {icon && (
                        <div
                            onClick={onIconClick}
                            className={cn(
                                "absolute right-3.5 top-1/2 -translate-y-1/2 text-muted transition-colors",
                                onIconClick
                                    ? "cursor-pointer hover:text-ink"
                                    : "pointer-events-none",
                            )}
                        >
                            {icon}
                        </div>
                    )}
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
    },
);

AdminInput.displayName = "AdminInput";
