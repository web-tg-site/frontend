import { ReactNode } from "react";
import { cn } from "@/shared/utils";

/**
 * RU: Пустое состояние списка/раздела: иконка, заголовок, пояснение, действие.
 * EN: Empty state block with icon, title, description and action.
 */
export const AdminEmptyState = ({
    icon,
    title,
    description,
    action,
    className,
}: {
    icon?: ReactNode;
    title: string;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
}) => (
    <div
        className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line px-6 py-12 text-center",
            className,
        )}
    >
        {icon && (
            <div className="mb-1 grid h-11 w-11 place-items-center rounded-full bg-surface-2 text-muted">
                {icon}
            </div>
        )}
        <p className="text-[15px] font-semibold text-ink">{title}</p>
        {description && (
            <p className="max-w-sm text-[13px] text-muted">{description}</p>
        )}
        {action && <div className="mt-3">{action}</div>}
    </div>
);
