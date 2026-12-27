import { Pencil, Trash2 } from "lucide-react";
import {
    AdminAvatar,
    AdminHighlight,
    AdminIconButton,
    AdminTable,
    AdminTableRow,
} from "@/shared/admin";
import { SOCIALS_OPTIONS } from "@/shared/config/social-options";
import { formatPrice } from "@/shared/utils";
import { AdminChannelsTableProps } from "../types/admin-channel-table.props";

const COLUMNS = [
    { header: "Номер" },
    { header: "Название" },
    { header: "Категория" },
    { header: "Подписчики", align: "right" as const },
    { header: "Стоимость", align: "right" as const },
    { header: "Соцсеть" },
];

const GRID = "grid grid-cols-[64px_minmax(0,2.4fr)_1.2fr_1fr_1fr_1fr] gap-4 items-center";
const GRID_WITH_ACTIONS = "grid grid-cols-[64px_minmax(0,2.4fr)_1.2fr_1fr_1fr_1fr_84px] gap-4 items-center";

const getSocialName = (type: string | undefined) =>
    SOCIALS_OPTIONS.find((social) => social.value === type)?.label ?? type ?? "—";

export const AdminChannelsTable = ({
    items,
    isLoading,
    searchTerm,
    withActions = true,
    onEdit,
    onDelete,
}: AdminChannelsTableProps) => {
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
            minWidth="900px"
        >
            {items.map((item) => (
                <AdminTableRow key={item.id} gridClassName={grid}>
                    <span className="text-muted tabular-nums">№{item.id}</span>
                    <span className="flex min-w-0 items-center gap-3">
                        <AdminAvatar photoUrl={item.image} name={item.name} size={40} />
                        <span className="truncate text-[15px] font-medium" title={item.name}>
                            <AdminHighlight text={item.name} term={searchTerm} />
                        </span>
                    </span>
                    <span className="truncate text-muted">{item.category}</span>
                    <span className="pr-2 text-right tabular-nums">
                        {formatPrice(item.subscribers)}
                    </span>
                    <span className="pr-2 text-right font-medium tabular-nums">
                        {formatPrice(item.price)} ₽
                    </span>
                    <span className="text-muted">{getSocialName(item.socialType)}</span>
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
