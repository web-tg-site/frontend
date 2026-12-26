"use client";

import { cn } from "@/shared/utils";
import { AdminButtonProps } from "../types/admin-button.props";
import { ADMIN_BUTTON_VARIANTS } from "../config";

/**
 * RU: Индикатор загрузки внутри кнопки.
 * EN: Inline loading indicator used inside the button.
 */
const Spinner = () => (
    <svg
        className="animate-spin h-5 w-5"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
    >
        <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
        />
        <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
    </svg>
);

/**
 * RU: Кнопка админки в стиле OVEL CRM (пилюля). Варианты: primary (чёрная),
 * RU: secondary (белая с обводкой), accent (коралловая SWAY), danger.
 * RU: Поддерживает состояние загрузки (loading) и все нативные атрибуты button.
 * EN: OVEL-style pill button: primary, secondary, accent and danger variants.
 */
export const AdminButton = ({
    children,
    className,
    loading,
    disabled,
    variant = "primary",
    type = "button", // По дефолту button, чтобы не сабмитил форму случайно
    ...props
}: AdminButtonProps) => {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={cn(
                "inline-flex min-h-10 items-center justify-center gap-2",
                "rounded-full border px-4 py-2",
                "text-sm font-semibold",
                "cursor-pointer transition duration-200 ease-press active:scale-97",
                "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
                ADMIN_BUTTON_VARIANTS[variant],
                className,
            )}
            {...props}
        >
            {loading ? <Spinner /> : children}
        </button>
    );
};
