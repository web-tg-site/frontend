import type { ReactNode } from "react";

export interface AdminTableRowProps {
    /** RU: CSS класс для grid-сетки (должен совпадать с columns в AdminTable). EN: CSS grid class (must match AdminTable columns). */
    gridClassName: string;
    /** RU: Содержимое ячеек строки. EN: Row cell content. */
    children: ReactNode;
    /** RU: Дополнительные классы. EN: Additional CSS classes. */
    className?: string;
}
