import { Check, Copy, Handshake, Link as LinkIcon, Pencil } from "lucide-react";
import { useState } from "react";
import {
    AdminBadge,
    AdminHighlight,
    AdminIconButton,
    AdminTableRow,
} from "@/shared/admin";
import { STATUS_BADGES } from "../config/status-badges";
import { IPersonalSelection, SelectionViews } from "../types/perosnal-selection.types";

export const SELECTION_GRID =
    "grid grid-cols-[minmax(0,2fr)_130px_1fr_130px_130px_120px] gap-4 items-center";

interface AdminSelectionRowProps extends IPersonalSelection {
    searchTerm?: string;
    views?: SelectionViews;
    onEdit?: (id: string) => void;
    onCopyLink?: (slug: string) => void;
    onCreateDeal?: (id: string) => void;
}

const shortId = (id: string) => (id ? `${id.slice(0, 4)}…${id.slice(-4)}` : "");

const formatDay = (iso: string) =>
    new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });

export const AdminSelectionRow = ({
    id,
    title,
    total,
    status,
    searchTerm = "",
    slug,
    views,
    onEdit,
    onCopyLink,
    onCreateDeal,
}: AdminSelectionRowProps) => {
    const [copied, setCopied] = useState<"link" | "id" | null>(null);
    const badge = STATUS_BADGES[status] ?? STATUS_BADGES.draft;

    const markCopied = (what: "link" | "id") => {
        setCopied(what);
        setTimeout(() => setCopied(null), 2000);
    };

    return (
        <AdminTableRow gridClassName={SELECTION_GRID}>
            <span className="truncate text-[15px] font-medium" title={title}>
                <AdminHighlight text={title} term={searchTerm} />
            </span>

            <button
                type="button"
                title={`Скопировать ID: ${id}`}
                onClick={() => {
                    navigator.clipboard.writeText(id);
                    markCopied("id");
                }}
                className="group flex w-fit cursor-pointer items-center gap-1.5 text-xs text-muted transition-colors hover:text-ink"
            >
                {copied === "id" ? (
                    <span className="text-positive">Скопировано</span>
                ) : (
                    shortId(id)
                )}
                <Copy size={12} className="opacity-50 group-hover:opacity-100" />
            </button>

            <span className="font-medium">{total}</span>

            <span>
                <AdminBadge tone={badge.tone}>{badge.label}</AdminBadge>
            </span>

            <span className="text-muted">
                {views ? `${views.views}, ${formatDay(views.lastAt)}` : "Не открывали"}
            </span>

            <span className="flex justify-end gap-1.5">
                <AdminIconButton label="Создать сделку" onClick={() => onCreateDeal?.(id)}>
                    <Handshake size={15} />
                </AdminIconButton>
                <AdminIconButton
                    label="Копировать ссылку"
                    onClick={() => {
                        onCopyLink?.(slug);
                        markCopied("link");
                    }}
                >
                    {copied === "link" ? <Check size={15} /> : <LinkIcon size={15} />}
                </AdminIconButton>
                <AdminIconButton label="Редактировать" onClick={() => onEdit?.(id)}>
                    <Pencil size={15} />
                </AdminIconButton>
            </span>
        </AdminTableRow>
    );
};
