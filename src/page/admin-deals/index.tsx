"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { DEAL_STAGES, format, useDeals, type Deal } from "@/entities/crm";
import {
    ADMIN_PAGINATION_PAGE_SIZE,
    AdminBadge,
    AdminButton,
    AdminHighlight,
    AdminInput,
    AdminMetricCard,
    AdminPageHeader,
    AdminPagination,
    AdminSegmentedControl,
    AdminTable,
} from "@/shared/admin";
import { getPaginatedItems, getTotalPages } from "@/shared/lib/pagination";
import { DealDialog, type DealStart } from "./deal-dialog";

type Filter = "open" | "done" | "cancelled" | "all";

const COLUMNS = [
    { header: "РК" },
    { header: "Этап" },
    { header: "Сумма", align: "right" as const },
    { header: "Получено", align: "right" as const },
    { header: "Маржа", align: "right" as const },
    { header: "Менеджер" },
];
const GRID =
    "grid grid-cols-[minmax(0,2fr)_170px_1fr_1fr_1fr_1fr] gap-4 items-center";

const isOpen = (deal: Deal) =>
    deal.stage !== "done" && deal.stage !== "cancelled";

const FILTERS: Record<Filter, (deal: Deal) => boolean> = {
    open: isOpen,
    done: (deal) => deal.stage === "done",
    cancelled: (deal) => deal.stage === "cancelled",
    all: () => true,
};

const sum = (deals: Deal[], pick: (deal: Deal) => number) =>
    deals.reduce((total, deal) => total + pick(deal), 0);

/** start — открыть «Новую РК» сразу: из карточки клиента или из заявки */
export const AdminDeals = ({ start }: { start?: DealStart } = {}) => {
    const router = useRouter();
    const [creating, setCreating] = useState<DealStart | null>(start ?? null);
    const { data: deals = [], isLoading, isError } = useDeals();
    const [filter, setFilter] = useState<Filter>("open");
    const [term, setTerm] = useState("");
    const [page, setPage] = useState(1);

    const needle = term.trim().toLowerCase();
    const found = deals.filter(
        (deal) =>
            FILTERS[filter](deal) &&
            `${deal.name} ${deal.client} №${deal.id} ${deal.placements.map((p) => p.channelName).join(" ")}`
                .toLowerCase()
                .includes(needle),
    );
    const totalPages = getTotalPages(found.length, ADMIN_PAGINATION_PAGE_SIZE);
    const currentPage = Math.min(page, Math.max(1, totalPages));
    const open = deals.filter(isOpen);

    return (
        <div>
            <AdminPageHeader
                title="РК"
                description="Рекламные кампании: кто сколько платит, что должны каналам и сколько остаётся"
                actions={
                    <AdminButton onClick={() => setCreating({})}>
                        <Plus size={16} /> Новая РК
                    </AdminButton>
                }
            />

            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <AdminMetricCard
                    label="В работе"
                    value={format.count(open.length)}
                    hint={`На сумму ${format.rub(sum(open, (d) => d.total))}`}
                />
                <AdminMetricCard
                    label="Ждём от клиентов"
                    value={format.rub(sum(deals, (d) => d.clientDebt))}
                    hint="Остаток по открытым РК"
                />
                <AdminMetricCard
                    label="Должны каналам"
                    value={format.rub(sum(deals, (d) => d.channelDebt))}
                    hint="Клиент заплатил, канал ещё нет"
                />
                <AdminMetricCard
                    emphasis
                    label="Маржа открытых РК"
                    value={format.share(
                        sum(open, (d) => d.margin),
                        sum(open, (d) => d.total),
                    )}
                    hint={`${format.rub(sum(open, (d) => d.margin))}, если клиенты заплатят полностью`}
                />
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
                <AdminSegmentedControl<Filter>
                    aria-label="Какие РК показать"
                    value={filter}
                    onChange={(value) => {
                        setFilter(value);
                        setPage(1);
                    }}
                    options={[
                        { value: "open", label: "В работе" },
                        { value: "done", label: "Закрытые" },
                        { value: "cancelled", label: "Отменённые" },
                        { value: "all", label: "Все" },
                    ]}
                />
                <div className="min-w-[240px] flex-1">
                    <AdminInput
                        variant="alternative"
                        placeholder="РК, клиент, номер или канал"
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
                        ? "Не удалось загрузить РК"
                        : "РК пока нет. Нажмите «Новая РК» и выберите клиента"
                }
            >
                {getPaginatedItems(
                    found,
                    currentPage,
                    ADMIN_PAGINATION_PAGE_SIZE,
                ).map((deal) => (
                    <button
                        key={deal.id}
                        type="button"
                        onClick={() => router.push(`/admin/deals/${deal.id}`)}
                        className={`${GRID} w-full cursor-pointer px-5 py-4 text-left text-[13px] text-ink tabular-nums transition-colors hover:bg-surface-2`}
                    >
                        <span className="min-w-0">
                            <b className="block truncate text-[15px] font-medium">
                                <AdminHighlight text={deal.name} term={term} />
                            </b>
                            <small className="text-xs text-muted">
                                №{deal.id}
                                {deal.name !== deal.client &&
                                    ` · ${deal.client}`}{" "}
                                · размещений: {deal.placements.length}
                            </small>
                        </span>
                        <span>
                            <AdminBadge tone={DEAL_STAGES[deal.stage].tone}>
                                {DEAL_STAGES[deal.stage].label}
                            </AdminBadge>
                        </span>
                        <span className="pr-2 text-right font-medium">
                            {format.rub(deal.total)}
                        </span>
                        <span className="pr-2 text-right text-muted">
                            {format.rub(deal.received)}
                        </span>
                        <span className="pr-2 text-right">
                            <b className="block font-semibold">
                                {format.share(deal.margin, deal.total)}
                            </b>
                            <small className="text-xs text-muted">
                                {format.rub(deal.margin)}
                            </small>
                        </span>
                        <span className="truncate text-muted">
                            {deal.manager?.name ?? "Не назначен"}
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
                <DealDialog
                    start={creating}
                    onClose={() => {
                        setCreating(null);
                        if (start) router.replace("/admin/deals");
                    }}
                />
            )}
        </div>
    );
};
