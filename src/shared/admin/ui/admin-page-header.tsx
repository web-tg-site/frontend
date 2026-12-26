import { ReactNode } from "react";
import { cn } from "@/shared/utils";
import { AdminPageTitle } from "./admin-page-title";

interface AdminPageHeaderProps {
    title: string;
    description?: ReactNode;
    /** RU: Кнопки действий справа от заголовка. */
    actions?: ReactNode;
    className?: string;
}

/**
 * RU: Шапка страницы: заголовок + описание слева, действия справа.
 * EN: Page header with title/description on the left and actions on the right.
 */
export const AdminPageHeader = ({
    title,
    description,
    actions,
    className,
}: AdminPageHeaderProps) => (
    <div
        className={cn(
            "mb-6 flex flex-wrap items-center justify-between gap-4",
            className,
        )}
    >
        <AdminPageTitle
            title={title}
            description={description}
            className="mb-0"
        />
        {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
    </div>
);
