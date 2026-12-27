import { BadgeCheck, Menu, Pencil, Pin, Trash2 } from "lucide-react";
import { AdminBadge, AdminHighlight, AdminIconButton } from "@/shared/admin";
import { cn } from "@/shared/utils";
import { AdminHeroRowProps } from "../types/admin-hero";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const HERO_GRID =
    "grid grid-cols-[28px_64px_90px_minmax(0,2fr)_80px_220px_84px] gap-4 items-center";

export const AdminHeroRow = ({
    id,
    channelId,
    message,
    time,
    isPinned,
    isVerified,
    searchTerm,
    onDelete,
    onEdit
}: AdminHeroRowProps) => {

    // --- DND HOOK ---
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1, // Перетаскиваемый элемент всегда сверху
        position: 'relative' as const,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                HERO_GRID,
                "group/row border-b border-line-soft px-5 py-4 text-[13px] text-ink transition-colors last:border-0",
                isDragging ? "bg-surface-2 opacity-60" : "bg-card hover:bg-surface-2"
            )}
        >
            <button
                type="button"
                aria-label="Перетащить"
                {...attributes} 
                {...listeners} 
                className="cursor-grab touch-none p-1 text-subtle transition-colors hover:text-ink active:cursor-grabbing"
            >
                <Menu size={18} />
            </button>

            <span className="text-muted tabular-nums">№{id}</span>
            <span className="text-muted">ID {channelId}</span>
            <span className="truncate text-[15px] font-medium" title={message}>
                <AdminHighlight text={message} term={searchTerm} />
            </span>
            <span className="text-muted">{time}</span>
            <span className="flex flex-wrap gap-1.5">
                {isPinned && (
                    <AdminBadge tone="accent"><Pin size={12} /> Закреплён</AdminBadge>
                )}
                {isVerified && (
                    <AdminBadge tone="positive"><BadgeCheck size={12} /> Галочка</AdminBadge>
                )}
                {!isPinned && !isVerified && <span className="text-subtle">—</span>}
            </span>
            <span className="flex justify-end gap-1.5">
                <AdminIconButton label="Редактировать" onClick={() => onEdit(id)}>
                    <Pencil size={15} />
                </AdminIconButton>
                <AdminIconButton label="Удалить" tone="danger" onClick={() => onDelete(id)}>
                    <Trash2 size={15} />
                </AdminIconButton>
            </span>
        </div>
    );
};
