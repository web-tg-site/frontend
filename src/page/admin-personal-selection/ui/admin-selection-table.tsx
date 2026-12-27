import { AdminTable } from "@/shared/admin";
import { AdminSelectionTableProps } from "../types/perosnal-selection.types";
import { AdminSelectionRow, SELECTION_GRID } from "./admin-selection-row";

const COLUMNS = [
    { header: "Номер" },
    { header: "Название компании" },
    { header: "ID" },
    { header: "Итоговая цена" },
    { header: "Статус" },
    { header: "Просмотры" },
    { header: "Действия", align: "right" as const },
];

export const AdminSelectionTable = ({
    items,
    isLoading,
    searchTerm,
    views,
    onEdit,
    onCopyLink,
    onCreateDeal,
    onDelete,
}: AdminSelectionTableProps) => (
    <AdminTable
        columns={COLUMNS}
        gridClassName={SELECTION_GRID}
        isLoading={Boolean(isLoading)}
        itemsCount={items.length}
        searchTerm={searchTerm}
        minWidth="1080px"
    >
        {items.map((item) => (
            <AdminSelectionRow
                key={item.id}
                {...item}
                views={views?.[item.slug]}
                searchTerm={searchTerm}
                onEdit={onEdit}
                onCopyLink={onCopyLink}
                onCreateDeal={onCreateDeal}
                onDelete={onDelete && (() => onDelete(item))}
            />
        ))}
    </AdminTable>
);
