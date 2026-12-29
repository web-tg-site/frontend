"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Search, Send } from "lucide-react";
import { format, useClients, type ClientSummary } from "@/entities/crm";
import {
    ADMIN_PAGINATION_PAGE_SIZE,
    AdminAvatar,
    AdminButton,
    AdminHighlight,
    AdminInput,
    AdminMetricCard,
    AdminPageHeader,
    AdminPagination,
    AdminTable,
} from "@/shared/admin";
import { getPaginatedItems, getTotalPages } from "@/shared/lib/pagination";
import { cn } from "@/shared/utils";
import { ClientDialog } from "./client-dialog";

const COLUMNS = [
    { header: "№" },
    { header: "Клиент" },
    { header: "Контакт" },
    { header: "РК" },
    { header: "Сумма РК", align: "right" as const },
    { header: "Долг", align: "right" as const },
    { header: "Маржа", align: "right" as const },
];
const GRID =
    "grid grid-cols-[40px_minmax(0,2.2fr)_minmax(0,1.4fr)_minmax(0,1.1fr)_1fr_1fr_1fr] gap-4 items-center";

type Filter = "all" | "active" | "debt" | "idle";

const FILTERS: {
    key: Filter;
    label: string;
    test: (client: ClientSummary) => boolean;
}[] = [
    { key: "all", label: "Все", test: () => true },
    {
        key: "active",
        label: "РК в работе",
        test: (client) => client.stats.activeCampaigns > 0,
    },
    { key: "debt", label: "Должны", test: (client) => client.stats.debt > 0 },
    {
        key: "idle",
        label: "Без РК",
        test: (client) => client.stats.campaigns === 0,
    },
];

/** Ноль показываем бледным прочерком, чтобы суммы читались быстрее */
const Money = ({ value, className }: { value: number; className?: string }) =>
    value ? (
        <span className={className}>{format.rub(value)}</span>
    ) : (
        <span className="text-subtle">—</span>
    );

const sum = (items: ClientSummary[], pick: (item: ClientSummary) => number) =>
    items.reduce((total, item) => total + pick(item), 0);

export const AdminClients = () => {
    const router = useRouter();
    const { data: clients = [], isLoading, isError } = useClients();
    const [term, setTerm] = useState("");
    const [page, setPage] = useState(1);
    const [creating, setCreating] = useState(false);
    const [filter, setFilter] = useState<Filter>("all");

    const needle = term.trim().toLowerCase();
    const test = FILTERS.find((item) => item.key === filter)!.test;
    const found = clients.filter(
        (client) =>
            test(client) &&
            [
                client.name,
                client.legalName,
                client.taxId,
                client.activity,
                client.primaryContact?.name,
                client.primaryContact?.telegram,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
                .includes(needle),
    );
    const totalPages = getTotalPages(found.length, ADMIN_PAGINATION_PAGE_SIZE);
    const currentPage = Math.min(page, Math.max(1, totalPages));
    const active = clients.filter((client) => client.stats.activeCampaigns > 0);
    const allTotal = sum(clients, (c) => c.stats.total);
    const marginPercent = allTotal
        ? (sum(clients, (c) => c.stats.margin) / allTotal) * 100
        : null;

    return (
        <div>
            <AdminPageHeader
                title="Клиенты"
                description="Компании, их контакты и все рекламные кампании"
                actions={
                    <AdminButton onClick={() => setCreating(true)}>
                        <Plus size={16} /> Клиент
                    </AdminButton>
                }
            />

            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <AdminMetricCard
                    label="Клиентов"
                    value={format.count(clients.length)}
                    hint={`С РК в работе: ${format.count(active.length)}`}
                />
                <AdminMetricCard
                    label="Сумма всех РК"
                    value={format.rub(sum(clients, (c) => c.stats.total))}
                    hint={`Получено ${format.rub(sum(clients, (c) => c.stats.received))}`}
                />
                <AdminMetricCard
                    label="Клиенты должны"
                    value={format.rub(sum(clients, (c) => c.stats.debt))}
                    hint="По открытым РК"
                    hintTone={
                        sum(clients, (c) => c.stats.debt)
                            ? "warning"
                            : "neutral"
                    }
                />
                <AdminMetricCard
                    emphasis
                    label="Маржа"
                    value={format.percent(marginPercent)}
                    hint={`${format.rub(sum(clients, (c) => c.stats.margin))}, если все заплатят полностью`}
                />
            </div>

            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="flex shrink-0 gap-1 rounded-full bg-card p-1 shadow-card">
                    {FILTERS.map((item) => {
                        const amount = clients.filter(item.test).length;
                        const isActive = filter === item.key;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => {
                                    setFilter(item.key);
                                    setPage(1);
                                }}
                                className={cn(
                                    "flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-ink text-card"
                                        : "text-muted hover:text-ink",
                                )}
                            >
                                {item.label}
                                <span
                                    className={cn(
                                        "rounded-full px-1.5 text-xs tabular-nums",
                                        isActive
                                            ? "bg-card/20"
                                            : "bg-surface-2",
                                    )}
                                >
                                    {amount}
                                </span>
                            </button>
                        );
                    })}
                </div>
                <div className="flex-1">
                    <AdminInput
                        variant="alternative"
                        placeholder="Название, юрлицо, ИНН или контакт"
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
                minWidth="980px"
                emptyMessage={
                    isError
                        ? "Не удалось загрузить клиентов"
                        : clients.length
                          ? "Под этот фильтр клиентов нет"
                          : "Клиентов пока нет. Нажмите «Клиент», чтобы добавить первого"
                }
            >
                {getPaginatedItems(
                    found,
                    currentPage,
                    ADMIN_PAGINATION_PAGE_SIZE,
                ).map((client, index) => (
                    <button
                        key={client.id}
                        type="button"
                        onClick={() =>
                            router.push(`/admin/clients/${client.id}`)
                        }
                        className={`${GRID} w-full cursor-pointer px-5 py-3.5 text-left text-[13px] text-ink tabular-nums transition-colors hover:bg-surface-2`}
                    >
                        <span className="text-muted">
                            {(currentPage - 1) * ADMIN_PAGINATION_PAGE_SIZE +
                                index +
                                1}
                        </span>
                        <span className="flex min-w-0 items-center gap-3">
                            <AdminAvatar
                                photoUrl={client.avatar}
                                name={client.name}
                                size={40}
                                letters={1}
                            />
                            <span className="min-w-0">
                                <b className="block truncate text-[15px] font-semibold">
                                    <AdminHighlight
                                        text={client.name}
                                        term={term}
                                    />
                                </b>
                                <small className="block truncate text-xs text-muted">
                                    {client.legalName ||
                                        client.activity ||
                                        "Юрлицо не указано"}
                                </small>
                            </span>
                        </span>
                        <span className="min-w-0">
                            {client.primaryContact ? (
                                <>
                                    <span className="block truncate font-medium">
                                        {client.primaryContact.name}
                                    </span>
                                    {client.primaryContact.telegram ? (
                                        <span className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full bg-surface-2 py-0.5 pr-2.5 pl-1 text-xs font-medium text-muted">
                                            <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#2AABEE] text-white">
                                                <Send
                                                    size={9}
                                                    className="-ml-px"
                                                />
                                            </span>
                                            <span className="truncate">
                                                {client.primaryContact.telegram.replace(
                                                    /^@/,
                                                    "",
                                                )}
                                            </span>
                                        </span>
                                    ) : (
                                        client.primaryContact.phone && (
                                            <span className="block truncate text-xs text-muted">
                                                {client.primaryContact.phone}
                                            </span>
                                        )
                                    )}
                                </>
                            ) : (
                                <span className="text-subtle">
                                    Контакта нет
                                </span>
                            )}
                        </span>
                        <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-1.5">
                                <span className="font-medium">
                                    {client.stats.campaigns || "—"}
                                </span>
                                {client.stats.activeCampaigns > 0 && (
                                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
                                        {client.stats.activeCampaigns} в работе
                                    </span>
                                )}
                            </span>
                            {client.stats.lastPublishAt && (
                                <small className="block truncate text-xs text-muted">
                                    Выход{" "}
                                    {format.day(
                                        client.stats.lastPublishAt.slice(0, 10),
                                    )}
                                </small>
                            )}
                        </span>
                        <span className="pr-2 text-right">
                            <Money
                                value={client.stats.total}
                                className="font-medium"
                            />
                            {client.stats.received > 0 && (
                                <small className="block text-xs text-muted">
                                    получено {format.rub(client.stats.received)}
                                </small>
                            )}
                        </span>
                        <span className="pr-2 text-right">
                            {client.stats.debt ? (
                                <span className="rounded-full bg-warning-soft px-2.5 py-1 font-medium text-warning">
                                    {format.rub(client.stats.debt)}
                                </span>
                            ) : client.stats.total ? (
                                <span className="rounded-full bg-positive-soft px-2.5 py-1 text-xs font-medium text-positive">
                                    Оплачено
                                </span>
                            ) : (
                                <span className="text-subtle">—</span>
                            )}
                        </span>
                        <span className="pr-2 text-right">
                            {client.stats.margin !== 0 &&
                            client.stats.marginPercent !== null ? (
                                <>
                                    <span className="font-semibold">
                                        {format.percent(
                                            client.stats.marginPercent,
                                        )}
                                    </span>
                                    <small className="block text-xs text-muted">
                                        {format.rub(client.stats.margin)}
                                    </small>
                                </>
                            ) : (
                                <span className="text-subtle">—</span>
                            )}
                        </span>
                    </button>
                ))}
            </AdminTable>

            <AdminPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

            {creating && (
                <ClientDialog
                    onClose={() => setCreating(false)}
                    onSaved={(client) =>
                        router.push(`/admin/clients/${client.id}`)
                    }
                />
            )}
        </div>
    );
};
