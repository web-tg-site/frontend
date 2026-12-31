"use client";

import Link from "next/link";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
    crmApi,
    ExpenseModal,
    OperationModal,
    format,
    useCrmAction,
    useFinance,
    type FinanceExpense,
    type FinanceOverview,
    type FinanceSummary,
} from "@/entities/crm";
import {
    AdminButton,
    AdminIconButton,
    AdminLoading,
    AdminMetricCard,
    AdminPageHeader,
    AdminPeriodPicker,
    AdminSectionCard,
    type AdminMetricTone,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import {
    calcChangePercent,
    formatChangePercent,
    useReportPeriodSearchParams,
} from "@/shared/lib/report-period";

import { FinanceTabs } from "./finance-tabs";

const SETTINGS_HREF = "/admin/finance/settings";
const LIST_ROW =
    "flex items-center gap-4 border-b border-line-soft py-3 text-[15px] tabular-nums last:border-0";

/** «+12 % к прошлому месяцу»; без прошлого периода — запасная подпись. */
const change = (
    data: FinanceOverview,
    key: keyof FinanceSummary,
    fallback: string,
): { hint: string; hintTone: AdminMetricTone } => {
    if (!data.previous || data.previous[key] === 0) {
        return { hint: fallback, hintTone: "neutral" };
    }
    const value = calcChangePercent(data.summary[key], data.previous[key]);
    return {
        hint: formatChangePercent(value, data.period) ?? fallback,
        hintTone: !value ? "neutral" : value > 0 ? "positive" : "negative",
    };
};

export const AdminFinance = () => {
    const { confirm } = useConfirm();
    const { state, setState } = useReportPeriodSearchParams();
    const { data, isLoading, isError, isFetching } = useFinance(state);
    const [expense, setExpense] = useState<FinanceExpense | "new" | null>(null);

    const deleteExpense = useCrmAction(crmApi.deleteExpense, {
        success: "Расход удалён",
    });

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                className="mb-1"
                title="Финансы"
                description={
                    data?.scope === "ip"
                        ? "Приходы на ИП: считаем по деньгам, которые пришли на счёт ИП"
                        : "Считаем по деньгам, которые пришли на счёт, а не по договорённостям"
                }
                actions={
                    <AdminButton onClick={() => setExpense("new")}>
                        <Plus size={16} /> Операция
                    </AdminButton>
                }
            />
            <FinanceTabs />
            <AdminPeriodPicker
                value={state}
                onChange={setState}
                resolved={data?.period}
                pending={isFetching}
            />

            {isLoading ? (
                <AdminLoading title="Считаем финансы..." />
            ) : isError || !data ? (
                <p className="py-20 text-center text-muted">
                    Не удалось загрузить финансы
                </p>
            ) : (
                <>
                    {data.ratesMissing && (
                        <p className="rounded-card bg-warning-soft px-5 py-4 text-[15px] text-warning">
                            Ставки налога и сбора заданы не для всего периода,
                            поэтому чистая прибыль завышена.{" "}
                            <Link
                                href={SETTINGS_HREF}
                                className="font-semibold underline underline-offset-4"
                            >
                                Задать ставки
                            </Link>
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <AdminMetricCard
                            label={
                                data.scope === "ip"
                                    ? "Приходы на ИП"
                                    : "Получено от клиентов"
                            }
                            value={format.rub(data.summary.received)}
                            {...change(
                                data,
                                "received",
                                `РК с оплатой: ${data.paidDeals}`,
                            )}
                        />
                        <AdminMetricCard
                            label="Валовая прибыль"
                            value={format.rub(data.summary.margin)}
                            hint={`${format.share(data.summary.margin, data.summary.received)} от оплат, сегодня ${format.rub(data.grossToday)}`}
                        />
                        <AdminMetricCard
                            label="Ждём от клиентов"
                            value={format.rub(data.pending.fromClients)}
                            hint={`Клиентов: ${data.pending.clientsCount}. Должны каналам ${format.rub(data.pending.toChannels)}`}
                        />
                        <AdminMetricCard
                            emphasis
                            label="Чистая по факту расходов"
                            value={format.rub(data.summary.net)}
                            {...change(
                                data,
                                "net",
                                "Вместе с планом расходов считает «Отчёт»",
                            )}
                        />
                    </div>

                    {(data.funds.length > 0 || data.openingDay) && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <AdminMetricCard
                                label="Свободно на счёте"
                                value={format.rub(data.freeCash)}
                                hint={
                                    data.openingDay
                                        ? "Не разложено по фондам"
                                        : "Считаем с нуля: не задан остаток на старте"
                                }
                            />
                            {data.funds.map((fund) => (
                                <AdminMetricCard
                                    key={fund.id}
                                    label={fund.name}
                                    value={format.rub(fund.balance)}
                                    hint={
                                        fund.offbook
                                            ? "Карта и USDT"
                                            : "В фонде"
                                    }
                                    action={
                                        <Link
                                            href="/admin/finance/funds"
                                            className="text-xs text-muted hover:text-ink"
                                        >
                                            Фонд
                                        </Link>
                                    }
                                />
                            ))}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                        <AdminSectionCard title="Расходы за период">
                            {data.expenses.length === 0 && (
                                <p className="text-[13px] text-muted">
                                    Расходов за этот период нет.
                                </p>
                            )}
                            {data.expenses.map((item) => (
                                <div key={item.id} className={LIST_ROW}>
                                    <span className="min-w-0 flex-1">
                                        {item.title}
                                        {item.payeeName &&
                                            ` · ${item.payeeName}`}
                                        <small className="block text-xs text-muted">
                                            {item.category},{" "}
                                            {format.day(item.day)}
                                            {item.fundName &&
                                                `, из фонда «${item.fundName}»`}
                                            {item.dealId && (
                                                <>
                                                    ,{" "}
                                                    <Link
                                                        href={`/admin/deals/${item.dealId}`}
                                                        className="text-accent hover:underline"
                                                    >
                                                        {item.dealClient}
                                                    </Link>
                                                </>
                                            )}
                                        </small>
                                    </span>
                                    <b className="font-semibold">
                                        {format.rub(item.amount)}
                                    </b>
                                    <span className="flex gap-1.5">
                                        <AdminIconButton
                                            label="Изменить расход"
                                            onClick={() => setExpense(item)}
                                        >
                                            <Pencil size={15} />
                                        </AdminIconButton>
                                        <AdminIconButton
                                            label="Удалить расход"
                                            tone="danger"
                                            onClick={() =>
                                                confirm({
                                                    title: "Удалить расход?",
                                                    description: `«${item.title}» на ${format.rub(item.amount)}`,
                                                    confirmText: "Удалить",
                                                    cancelText: "Назад",
                                                    onConfirm: async () => {
                                                        await deleteExpense
                                                            .mutateAsync(
                                                                item.id,
                                                            )
                                                            .catch(
                                                                () => undefined,
                                                            );
                                                    },
                                                })
                                            }
                                        >
                                            <Trash2 size={15} />
                                        </AdminIconButton>
                                    </span>
                                </div>
                            ))}
                        </AdminSectionCard>

                        <AdminSectionCard title="Оплаты за период">
                            {data.payments.length === 0 && (
                                <p className="text-[13px] text-muted">
                                    Оплат за этот период нет. Они записываются в
                                    карточке сделки.
                                </p>
                            )}
                            {data.payments.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/admin/deals/${item.dealId}`}
                                    className={`${LIST_ROW} hover:text-accent`}
                                >
                                    <span className="min-w-0 flex-1 truncate">
                                        {item.client}
                                        <small className="block text-xs text-muted">
                                            {item.amount < 0 && "Возврат, "}
                                            {format.day(item.day)}
                                        </small>
                                    </span>
                                    <b className="font-semibold">
                                        {format.rub(item.amount)}
                                    </b>
                                </Link>
                            ))}
                        </AdminSectionCard>
                    </div>

                    {expense === "new" && (
                        <OperationModal
                            categories={data.categories}
                            onClose={() => setExpense(null)}
                        />
                    )}
                    {expense && expense !== "new" && (
                        <ExpenseModal
                            expense={expense}
                            categories={data.categories}
                            onClose={() => setExpense(null)}
                        />
                    )}
                </>
            )}
        </div>
    );
};
