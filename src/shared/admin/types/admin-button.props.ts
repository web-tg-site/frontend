import { ButtonHTMLAttributes, ReactNode } from "react";

export interface AdminButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    loading?: boolean;
    href?: never; // Запрещаем передавать href, так как это кнопка
    /**
     * RU: primary — чёрная пилюля, secondary — белая с обводкой,
     * RU: accent — фирменный коралловый, danger — удаление.
     */
    variant?: "primary" | "secondary" | "accent" | "danger";
}
