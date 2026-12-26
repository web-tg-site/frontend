import type { ReactNode } from "react";

export interface AdminTableColumn {
    /** RU: Заголовок колонки. EN: Column header label. */
    header: string;
    /** RU: Выравнивание (по умолчанию left). EN: Alignment (default: left). */
    align?: "left" | "right";
}

export interface AdminTableProps {
    /** RU: Заголовки колонок. EN: Table column definitions. */
    columns: AdminTableColumn[];
    /** RU: CSS класс для grid-сетки (должен совпадать с row-компонентами). EN: CSS grid class (must match row components). */
    gridClassName: string;
    /** RU: Состояние загрузки — показывается скелетон. EN: Loading state; shows skeleton rows. */
    isLoading: boolean;
    /** RU: Количество элементов (для пустого состояния). EN: Items count (used for empty state). */
    itemsCount: number;
    /** RU: Дочерние элементы — строки таблицы. EN: Children nodes (table rows). */
    children: ReactNode;
    /** RU: Термин поиска — влияет на пустое сообщение. EN: Search term affecting empty-state message. */
    searchTerm?: string;
    /** RU: Сообщение когда список пуст (без поиска). EN: Message shown when list is empty (no search). */
    emptyMessage?: string;
    /** RU: Сообщение когда поиск не дал результатов. EN: Message shown when search returns no results. */
    emptySearchMessage?: string;
    /** RU: Минимальная ширина таблицы (для горизонтального скролла). EN: Minimum table width (for horizontal scroll). */
    minWidth?: string;
    /** RU: Количество скелетон-строк при загрузке. EN: Number of skeleton rows during loading. */
    skeletonCount?: number;
}
