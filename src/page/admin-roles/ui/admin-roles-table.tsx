import { Pencil, Trash2 } from "lucide-react";
import {
    AdminHighlight,
    AdminIconButton,
    AdminRowSelect,
    AdminTable,
    AdminTableRow,
} from "@/shared/admin";
import { ROLES_OPTION } from "../config/roles-option";
import { AdminRolesTableProps } from "../types/admin-roles";

const COLUMNS = [
    { header: "Номер" },
    { header: "Имя" },
    { header: "Почта для входа" },
    { header: "Роль" },
    { header: "Действия", align: "right" as const },
];

const GRID = "grid grid-cols-[64px_minmax(0,1.4fr)_minmax(0,1.6fr)_200px_96px] gap-4 items-center";

export const AdminRolesTable = ({
    items,
    isLoading,
    onDelete,
    onEditEmail,
    searchTerm,
    onRoleChange,
}: AdminRolesTableProps) => (
    <AdminTable
        columns={COLUMNS}
        gridClassName={GRID}
        isLoading={isLoading}
        itemsCount={items.length}
        searchTerm={searchTerm}
        emptyMessage="Список участников пуст"
        minWidth="820px"
    >
        {items.map((item) => (
            <AdminTableRow key={item.id} gridClassName={GRID}>
                <span className="text-muted tabular-nums">№{item.id}</span>
                <span className="truncate text-[15px] font-medium" title={item.name}>
                    <AdminHighlight text={item.name} term={searchTerm} />
                </span>
                <span className="truncate text-muted">{item.email}</span>
                <AdminRowSelect
                    options={ROLES_OPTION}
                    value={item.role}
                    onChange={(value) => onRoleChange(item.id, String(value))}
                />
                <span className="flex justify-end gap-1.5">
                    <AdminIconButton
                        label="Изменить почту"
                        onClick={() => onEditEmail(item)}
                    >
                        <Pencil size={15} />
                    </AdminIconButton>
                    <AdminIconButton
                        label="Удалить"
                        tone="danger"
                        onClick={() => onDelete(item.id)}
                    >
                        <Trash2 size={15} />
                    </AdminIconButton>
                </span>
            </AdminTableRow>
        ))}
    </AdminTable>
);
