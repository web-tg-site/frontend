"use client";

import { cn } from "@/shared/utils";
import type { AdminTableRowProps } from "../../types/admin-table-row.props";

/**
 * RU: Базовая строка таблицы админки.
 * RU: Обеспечивает единый стиль: карточка, hover, скругление.
 * RU: Используйте тот же gridClassName, что и в AdminTable.
 * EN: Base row component for admin tables.
 * EN: Provides consistent card, hover, and rounded styles.
 * EN: Use the same gridClassName as in AdminTable.
 */
export const AdminTableRow = ({
    gridClassName,
    children,
    className,
}: AdminTableRowProps) => {
    return (
        <div
            className={cn(
                gridClassName,
                "group/row px-5 py-4 text-[13px] text-ink transition-colors duration-200 hover:bg-surface-2",
                className,
            )}
        >
            {children}
        </div>
    );
};
