import type { ReactNode } from "react";
import { cn } from "@/shared/utils";
import { AdminCard } from "../admin-card";

/**
 * RU: Карточка для формы админки: заголовок, пояснение под ним и иконка слева.
 * EN: Admin form card with optional title, description and icon.
 */
export const AdminFormCard = ({
    title,
    description,
    icon,
    className = "",
    children,
}: {
    title?: string;
    description?: ReactNode;
    icon?: ReactNode;
    className?: string;
    children: ReactNode;
}) => {
    return (
        <AdminCard className={cn("p-6", className)}>
            {title && (
                <div className="mb-5 flex items-start gap-3">
                    {icon && (
                        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-2xl bg-surface-2 text-ink">
                            {icon}
                        </span>
                    )}
                    <div className="min-w-0">
                        <p className="text-[18px] leading-[1.2] font-semibold tracking-[-0.02em] text-ink">
                            {title}
                        </p>
                        {description && (
                            <p className="mt-1 text-[13px] text-muted">
                                {description}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {children}
        </AdminCard>
    );
};
