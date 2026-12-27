import { HelpCircle, Pencil, Trash2, icons } from "lucide-react";
import {
    AdminHighlight,
    AdminIconButton,
    AdminTable,
    AdminTableRow,
} from "@/shared/admin";
import { AdminCategoriesTableProps } from "../types/props";

const COLUMNS = [
    { header: "Номер" },
    { header: "Название" },
    { header: "Иконка" },
    { header: "Цвет" },
];

const GRID = "grid grid-cols-[64px_minmax(0,2fr)_1.2fr_1fr] gap-4 items-center";
const GRID_WITH_ACTIONS = "grid grid-cols-[64px_minmax(0,2fr)_1.2fr_1fr_84px] gap-4 items-center";

const CategoryIcon = ({ name }: { name: string }) => {
    const key = name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
    const Icon = icons[key as keyof typeof icons] ?? HelpCircle;
    return <Icon size={18} />;
};

export const AdminCategoriesTable = ({
    items,
    isLoading,
    searchTerm,
    withActions = true,
    onEdit,
    onDelete,
}: AdminCategoriesTableProps) => {
    const grid = withActions ? GRID_WITH_ACTIONS : GRID;

    return (
        <AdminTable
            columns={
                withActions
                    ? [...COLUMNS, { header: "Действия", align: "right" }]
                    : COLUMNS
            }
            gridClassName={grid}
            isLoading={Boolean(isLoading)}
            itemsCount={items.length}
            searchTerm={searchTerm}
            emptyMessage="Список категорий пуст"
        >
            {items.map((item) => (
                <AdminTableRow key={item.id} gridClassName={grid}>
                    <span className="text-muted tabular-nums">№{item.id}</span>
                    <span className="truncate text-[15px] font-medium" title={item.name}>
                        <AdminHighlight text={item.name} term={searchTerm} />
                    </span>
                    <span className="flex items-center gap-2.5 text-muted">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface-2 text-ink">
                            <CategoryIcon name={item.icon} />
                        </span>
                        {item.icon}
                    </span>
                    <span className="flex items-center gap-2.5 text-muted uppercase">
                        <span
                            className="h-5 w-5 rounded-full border border-line"
                            style={{ backgroundColor: item.color }}
                        />
                        {item.color}
                    </span>
                    {withActions && (
                        <span className="flex justify-end gap-1.5">
                            <AdminIconButton
                                label="Редактировать"
                                onClick={() => onEdit?.(item.id)}
                            >
                                <Pencil size={15} />
                            </AdminIconButton>
                            <AdminIconButton
                                label="Удалить"
                                tone="danger"
                                onClick={() => onDelete?.(item.id)}
                            >
                                <Trash2 size={15} />
                            </AdminIconButton>
                        </span>
                    )}
                </AdminTableRow>
            ))}
        </AdminTable>
    );
};
