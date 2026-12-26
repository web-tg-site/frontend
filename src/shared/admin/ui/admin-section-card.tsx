import { ReactNode } from "react";
import { cn } from "@/shared/utils";
import { AdminCard } from "./admin-card";

interface AdminSectionCardProps {
    /** RU: Надзаголовок капсом (как eyebrow в OVEL CRM). */
    eyebrow?: string;
    title: string;
    description?: ReactNode;
    /** RU: Счётчик/кнопки справа от заголовка. */
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}

/**
 * RU: Карточка раздела настроек (settings-card из OVEL CRM): eyebrow, заголовок, действия.
 * EN: Settings section card (OVEL settings-card) with eyebrow, title and actions.
 */
export const AdminSectionCard = ({
    eyebrow,
    title,
    description,
    actions,
    children,
    className,
}: AdminSectionCardProps) => (
    <AdminCard className={cn("p-6 md:p-7", className)}>
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
                {eyebrow && (
                    <p className="mb-1.5 text-[11px] font-semibold tracking-[0.08em] text-subtle uppercase">
                        {eyebrow}
                    </p>
                )}
                <h2 className="text-[20px] leading-[1.2] font-semibold tracking-[-0.02em] text-ink">
                    {title}
                </h2>
                {description && (
                    <p className="mt-1.5 max-w-[640px] text-[13px] text-muted">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
        </div>

        {children}
    </AdminCard>
);
