"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Mail, MailWarning, Search } from "lucide-react";
import {
    format,
    LEAD_STATUSES,
    useLeads,
    type Lead,
    type LeadStatus,
} from "@/entities/crm";
import { SUPERADMIN } from "@/entities/staff";
import {
    ADMIN_PAGINATION_PAGE_SIZE,
    AdminBadge,
    AdminButton,
    AdminHighlight,
    AdminInput,
    AdminPageHeader,
    AdminPagination,
    AdminSegmentedControl,
    AdminTable,
} from "@/shared/admin";
import { getPaginatedItems, getTotalPages } from "@/shared/lib/pagination";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { LeadPanel } from "./lead-panel";
import { RecipientsDialog } from "./recipients-dialog";

type Filter = LeadStatus | "all";

const COLUMNS = [
    { header: "Клиент" },
    { header: "Комментарий" },
    { header: "Источник" },
    { header: "Менеджер" },
    { header: "Статус" },
    { header: "Когда", align: "right" as const },
];
const GRID =
    "grid grid-cols-[minmax(0,1.5fr)_minmax(0,1.8fr)_1fr_1fr_120px_120px] gap-4 items-center";

export const AdminLeads = () => {
    const router = useRouter();
    const openId = Number(useSearchParams().get("id")) || null;
    const { data: leads = [], isLoading, isError } = useLeads();
    const [filter, setFilter] = useState<Filter>("all");
    const [term, setTerm] = useState("");
    const [page, setPage] = useState(1);
    const [isRecipientsOpen, setRecipientsOpen] = useState(false);
    const { data: profile } = useAdminProfile();

    const needle = term.trim().toLowerCase();
    const found = leads.filter(
        (lead) =>
            (filter === "all" || lead.status === filter) &&
            [lead.name, lead.phone, lead.telegram, lead.comment]
                .join(" ")
                .toLowerCase()
                .includes(needle),
    );
    const totalPages = getTotalPages(found.length, ADMIN_PAGINATION_PAGE_SIZE);
    const currentPage = Math.min(page, Math.max(1, totalPages));
    const opened = leads.find((lead) => lead.id === openId);

    const open = (lead: Lead | null) =>
        router.replace(lead ? `/admin/leads?id=${lead.id}` : "/admin/leads", {
            scroll: false,
        });

    const withCount = (label: string, status: LeadStatus) => {
        const total = leads.filter((lead) => lead.status === status).length;
        return total ? `${label} ${total}` : label;
    };

    return (
        <div>
            <AdminPageHeader
                title="Заявки"
                description="Всё, что клиенты отправили через форму на сайте"
                actions={
                    profile?.type === SUPERADMIN && (
                        <AdminButton
                            variant="secondary"
                            onClick={() => setRecipientsOpen(true)}
                        >
                            <Mail size={16} /> Кому приходят письма
                        </AdminButton>
                    )
                }
            />

            <div className="mb-4 flex flex-wrap items-center gap-2">
                <AdminSegmentedControl<Filter>
                    aria-label="Статус заявок"
                    value={filter}
                    onChange={(value) => {
                        setFilter(value);
                        setPage(1);
                    }}
                    options={[
                        { value: "all", label: "Все" },
                        { value: "new", label: withCount("Новые", "new") },
                        {
                            value: "in_work",
                            label: withCount("В работе", "in_work"),
                        },
                        { value: "deal", label: "Сделки" },
                        { value: "rejected", label: "Отказы" },
                        { value: "spam", label: "Спам" },
                    ]}
                />
                <div className="min-w-[240px] flex-1">
                    <AdminInput
                        variant="alternative"
                        placeholder="Имя, телефон, Telegram или комментарий"
                        icon={<Search size={16} />}
                        value={term}
                        onChange={(event) => {
                            setTerm(event.target.value);
                            setPage(1);
                        }}
                    />
                </div>
            </div>

            <AdminTable
                columns={COLUMNS}
                gridClassName={GRID}
                isLoading={isLoading}
                itemsCount={found.length}
                searchTerm={term}
                minWidth="960px"
                emptyMessage={
                    isError
                        ? "Не удалось загрузить заявки"
                        : "Заявок пока нет. Новые появятся сразу после отправки формы"
                }
            >
                {getPaginatedItems(
                    found,
                    currentPage,
                    ADMIN_PAGINATION_PAGE_SIZE,
                ).map((lead) => (
                    <button
                        key={lead.id}
                        type="button"
                        onClick={() => open(lead)}
                        className={`${GRID} w-full cursor-pointer px-5 py-4 text-left text-[13px] text-ink transition-colors hover:bg-surface-2`}
                    >
                        <span className="min-w-0">
                            <b className="block truncate text-[15px] font-medium">
                                <AdminHighlight
                                    text={lead.name || "Без имени"}
                                    term={term}
                                />
                            </b>
                            <small className="block truncate text-xs text-muted">
                                {lead.phone} · {lead.telegram}
                            </small>
                        </span>
                        <span className="line-clamp-2 text-muted">
                            {lead.comment || "—"}
                        </span>
                        <span className="truncate text-muted">
                            {lead.sourceLabel ?? "Неизвестно"}
                        </span>
                        <span className="truncate text-muted">
                            {lead.manager?.name ?? "Не назначен"}
                        </span>
                        <span className="flex items-center gap-1.5">
                            <AdminBadge tone={LEAD_STATUSES[lead.status].tone}>
                                {LEAD_STATUSES[lead.status].label}
                            </AdminBadge>
                            {!lead.mailSent && (
                                <span
                                    title="Письмо на почту не ушло"
                                    className="text-warning"
                                >
                                    <MailWarning size={15} />
                                </span>
                            )}
                        </span>
                        <span className="pr-2 text-right text-muted">
                            {format.moment(lead.createdAt)}
                        </span>
                    </button>
                ))}
            </AdminTable>

            <AdminPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

            {isRecipientsOpen && (
                <RecipientsDialog onClose={() => setRecipientsOpen(false)} />
            )}

            {opened && (
                <LeadPanel
                    key={opened.id}
                    lead={opened}
                    onClose={() => open(null)}
                />
            )}
        </div>
    );
};
