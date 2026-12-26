import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/utils";

interface AdminIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** RU: Подпись для подсказки и экранного чтения. */
    label: string;
    tone?: "default" | "danger";
    children: ReactNode;
}

/**
 * RU: Круглая кнопка-иконка для действий в строках таблиц.
 */
export const AdminIconButton = ({
    label,
    tone = "default",
    children,
    className,
    ...props
}: AdminIconButtonProps) => (
    <button
        type="button"
        title={label}
        aria-label={label}
        className={cn(
            "grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-surface-2 text-muted transition duration-200 active:scale-92 disabled:cursor-wait disabled:opacity-50",
            tone === "danger"
                ? "hover:bg-danger-soft hover:text-danger"
                : "hover:bg-ink hover:text-on-ink",
            className,
        )}
        {...props}
    >
        {children}
    </button>
);
