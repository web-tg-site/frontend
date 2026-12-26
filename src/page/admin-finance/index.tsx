"use client";

import Link from "next/link";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
    crmApi,
    ExpenseModal,
    format,
    MoneyModal,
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
import { getErrorMessage } from "@/shared/utils";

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
        hint: formatChangePercent(value, data.period.key) ?? fallback,
        hintTone: !value ? "neutral" : value > 0 ? "positive" : "negative",
    };
};

const ProfitSteps = ({ data }: { data: FinanceOverview }) => {
    const { summary: s, rate } = data;
    const steps: { label: string; value: number; total?: boolean }[] = [
        { label: "Получено от клиентов", value: s.received },
        { label: "Каналам за размещения", value: -s.channelCosts },
        { label: "Другие расходы сделок", value: -s.directExpenses },
        { label: "Маржа", value: s.margin, total: true },
        { label: "Общие расходы", value: -s.overhead },
        {
            label: `Рекламный сбор${rate ? `, ${format.percent(rate.levyPercent)}` : ""}`,
            value: -s.levy,
        },
        { label: "Бонусы менеджеров", value: -s.managerBonus },
        {
            label: `Налог${rate && rate.taxMode !== "none" ? `, ${format.percent(rate.taxPercent)}` : ""}`,
            value: -s.tax,
        },
        { label: "Чистая прибыль", value: s.net, total: true },
    ];

    return (
        <dl className="text-[15px] tabular-nums">
            {steps.map((step) => (
                <div
                    key={step.label}
                    className="flex justify-between gap-4 border-b border-line-soft py-2.5 last:border-0"
                >
                    <dt className={step.total ? "font-semibold" : "text-muted"}>
                        {step.label}
                    </dt>
                    <dd className={step.total ? "font-semibold" : "font-medium"}>
                        {format.rub(step.value || 0)}
                    </dd>
                </div>
            ))}
        </dl>
    );
};

export const AdminFinance = () => {
    const { confirm } = useConfirm();
    const { state, setState } = useReportPeriodSearchParams();
    const { data, isLoading, isError, isFetching } = useFinance(state);
    const [expense, setExpense] = useState<FinanceExpense | "new" | null>(null);
    const [payoutFor, setPayoutFor] = useState<string | null>(null);

    const deleteExpense = useCrmAction(crmApi.deleteExpense, {
        success: "Расход удалён",
    });
    const addPayout = useCrmAction(crmApi.addFounderPayout, {
        success: "Выплата записана",
        silentError: true,
        onDone: () => setPayoutFor(null),
    });
    const deletePayout = useCrmAction(crmApi.deleteFounderPayout, {
        success: "Выплата удалена",
    });

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                className="mb-1"
                title="Финансы"
                description="Считаем по деньгам, которые пришли на счёт, а не по договорённостям"
                actions={
                    <AdminButton onClick={() => setExpense("new")}>
                        <Plus size={16} /> Расход
                    </AdminButton>
                }
            />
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
                                Задать ставки и доли
                            </Link>
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <AdminMetricCard
                            label="Получено от клиентов"
                            value={format.rub(data.summary.received)}
                            {...change(
                                data,
                                "received",
                                `Сделок с оплатой: ${data.paidDeals}`,
                            )}
                        />
                        <AdminMetricCard
                            label="Маржа"
                            value={format.rub(data.summary.margin)}
                            {...change(
                                data,
                                "margin",
                                "После оплаты каналам и расходов сделок",
                            )}
                        />
                        <AdminMetricCard
                            label="Ждём от клиентов"
                            value={format.rub(data.pending.fromClients)}
                            hint={`Клиентов: ${data.pending.clientsCount}. Должны каналам ${format.rub(data.pending.toChannels)}`}
                        />
                        <AdminMetricCard
                            emphasis
                            label="Чистая прибыль"
                            value={format.rub(data.summary.net)}
                            {...change(
                                data,
                                "net",
                                "После расходов, сбора и налога",
                            )}
                        />
                    </div>

                    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                        <AdminSectionCard title="Как получилась прибыль">
                            <ProfitSteps data={data} />
                        </AdminSectionCard>

                        <AdminSectionCard
                            title="Доли основателей"
                            description="Остаток считается за всё время: заработано минус выплачено"
                            actions={
                                <Link
                                    href={SETTINGS_HREF}
                                    className="text-[13px] font-medium text-accent hover:underline"
                                >
                                    Настроить доли
                                </Link>
                            }
                        >
                            {data.founders.length === 0 && (
                                <p className="text-[13px] text-muted">
                                    Доли ещё не заданы.
                                </p>
                            )}
                            {data.founders.map((founder) => (
                                <div key={founder.name} className={LIST_ROW}>
                                    <span className="min-w-0 flex-1">
                                        <b className="font-medium">
                                            {founder.name}
                                        </b>
                                        <small className="block text-xs text-muted">
                                            За период{" "}
                                            {format.rub(founder.inPeriod)},
                                            выплачено {format.rub(founder.paid)}
                                        </small>
                                    </span>
                                    <span className="text-right">
                                        <b className="font-semibold">
                                            {format.rub(founder.left)}
                                        </b>
                                        <small className="block text-xs text-muted">
                                            к выплате
                                        </small>
                                    </span>
                                    <AdminButton
                                        variant="secondary"
                                        className="min-h-8 px-3 py-1 text-xs"
                                        onClick={() => {
                                            addPayout.reset();
                                            setPayoutFor(founder.name);
                                        }}
                                    >
                                        Выплатить
                                    </AdminButton>
                                </div>
                            ))}
                            {data.payouts.length > 0 && (
                                <div className="mt-5">
                                    <h3 className="mb-1 text-[13px] font-medium text-muted">
                                        Выплаты за период
                                    </h3>
                                    {data.payouts.map((item) => (
                                        <div key={item.id} className={LIST_ROW}>
                                            <span className="min-w-0 flex-1">
                                                {item.name}
                                                <small className="block text-xs text-muted">
                                                    {[
                                                        format.day(item.day),
                                                        item.note,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(", ")}
                                                </small>
                                            </span>
                                            <b className="font-semibold">
                                                {format.rub(item.amount)}
                                            </b>
                                            <AdminIconButton
                                                label="Удалить выплату"
                                                tone="danger"
                                                onClick={() =>
                                                    confirm({
                                                        title: "Удалить выплату?",
                                                        description: `${item.name}, ${format.rub(item.amount)}`,
                                                        confirmText: "Удалить",
                                                        cancelText: "Назад",
                                                        onConfirm: async () => {
                                                            await deletePayout
                                                                .mutateAsync(
                                                                    item.id,
                                                                )
                                                                .catch(
                                                                    () =>
                                                                        undefined,
                                                                );
                                                        },
                                                    })
                                                }
                                            >
                                                <Trash2 size={15} />
                                            </AdminIconButton>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </AdminSectionCard>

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
                                        <small className="block text-xs text-muted">
                                            {item.category},{" "}
                                            {format.day(item.day)}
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

                    {expense && (
                        <ExpenseModal
                            expense={expense === "new" ? undefined : expense}
                            categories={data.categories}
                            onClose={() => setExpense(null)}
                        />
                    )}
                    {payoutFor && (
                        <MoneyModal
                            title={`Выплата: ${payoutFor}`}
                            hint="Запись для учёта. Сами деньги переводите в банке."
                            confirmText="Записать"
                            loading={addPayout.isPending}
                            error={getErrorMessage(addPayout.error)}
                            onClose={() => setPayoutFor(null)}
                            onSubmit={(value) =>
                                addPayout.mutate({ name: payoutFor, ...value })
                            }
                        />
                    )}
                </>
            )}
        </div>
    );
};
