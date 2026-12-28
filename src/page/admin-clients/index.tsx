"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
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
import { ClientDialog } from "./client-dialog";

const COLUMNS = [
    { header: "№" },
    { header: "Клиент" },
    { header: "Контакт" },
    { header: "РК", align: "right" as const },
    { header: "Сумма", align: "right" as const },
    { header: "Долг", align: "right" as const },
    { header: "Маржа", align: "right" as const },
];
const GRID =
    "grid grid-cols-[48px_minmax(0,2fr)_minmax(0,1.3fr)_70px_1fr_1fr_1fr] gap-4 items-center";

const sum = (items: ClientSummary[], pick: (item: ClientSummary) => number) =>
    items.reduce((total, item) => total + pick(item), 0);

export const AdminClients = () => {
    const router = useRouter();
    const { data: clients = [], isLoading, isError } = useClients();
    const [term, setTerm] = useState("");
    const [page, setPage] = useState(1);
    const [creating, setCreating] = useState(false);

    const needle = term.trim().toLowerCase();
    const found = clients.filter((client) =>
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
                    value={format.rub(sum(clients, (c) => c.stats.margin))}
                    hint="Если все заплатят полностью"
                />
            </div>

            <div className="mb-4">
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
                        : "Клиентов пока нет. Они появятся сами после первой продажи или нажмите «Клиент»"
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
                        className={`${GRID} w-full cursor-pointer px-5 py-4 text-left text-[13px] text-ink tabular-nums transition-colors hover:bg-surface-2`}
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
                                size={36}
                                letters={1}
                            />
                            <span className="min-w-0">
                                <b className="block truncate text-[15px] font-medium">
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
                        <span className="min-w-0 truncate text-muted">
                            {client.primaryContact
                                ? [
                                      client.primaryContact.name,
                                      client.primaryContact.telegram,
                                  ]
                                      .filter(Boolean)
                                      .join(" · ")
                                : "—"}
                        </span>
                        <span className="pr-2 text-right">
                            {client.stats.campaigns}
                        </span>
                        <span className="pr-2 text-right font-medium">
                            {format.rub(client.stats.total)}
                        </span>
                        <span
                            className={`pr-2 text-right ${client.stats.debt ? "text-warning" : "text-muted"}`}
                        >
                            {format.rub(client.stats.debt)}
                        </span>
                        <span className="pr-2 text-right font-medium">
                            {format.rub(client.stats.margin)}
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
