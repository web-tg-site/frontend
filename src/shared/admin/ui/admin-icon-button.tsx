import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/utils";
import { AdminTooltip } from "./admin-tooltip";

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
    <AdminTooltip text={label} className="shrink-0">
        <button
            type="button"
            aria-label={label}
            className={cn(
                "grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-surface-2 text-muted transition duration-200 group-hover/row:bg-surface-3 active:scale-92 disabled:cursor-wait disabled:opacity-50",
                tone === "danger"
                    ? "hover:bg-danger! hover:text-white"
                    : "hover:bg-ink! hover:text-on-ink",
                className,
            )}
            {...props}
        >
            {children}
        </button>
    </AdminTooltip>
);
