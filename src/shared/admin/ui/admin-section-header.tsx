import { ReactNode } from "react";
import { cn } from "@/shared/utils";

interface AdminSectionHeaderProps {
    title: string;
    description?: ReactNode;
    /** RU: Кнопки действий справа от заголовка. */
    actions?: ReactNode;
    className?: string;
}

/**
 * RU: Шапка раздела внутри страницы (например, вкладки центра настроек):
 * RU: заголовок второго уровня, описание и действия. Заголовок страницы
 * RU: при этом остаётся один — AdminPageHeader.
 * EN: In-page section header (h2) with description and actions.
 */
export const AdminSectionHeader = ({
    title,
    description,
    actions,
    className,
}: AdminSectionHeaderProps) => (
    <div
        className={cn(
            "flex flex-wrap items-start justify-between gap-4",
            className,
        )}
    >
        <div className="min-w-0">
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
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
    </div>
);
