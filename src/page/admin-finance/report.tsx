"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import {
    crmApi,
    format,
    monthLabel,
    shiftMonth,
    thisMonth,
    useCrmAction,
    useReport,
    type MonthReport,
    type ReportLine,
} from "@/entities/crm";
import {
    AdminBadge,
    AdminButton,
    AdminCard,
    AdminLoading,
    AdminMetricCard,
    AdminPageHeader,
    AdminSegmentedControl,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { formatReportPeriodLabel } from "@/shared/lib/report-period";
import { cn } from "@/shared/utils";
import { CloseMonthModal } from "./close-month-modal";
import { FinanceTabs } from "./finance-tabs";

type Span = "month" | "quarter" | "year";
const SPAN: Record<Span, number> = { month: 1, quarter: 3, year: 12 };

/** Границы месяца, квартала или года, в который попадает month */
const rangeOf = (span: Span, month: string) => {
    const number = Number(month.slice(5)) - 1;
    const from = shiftMonth(month, -(number % SPAN[span]));
    return { from, to: shiftMonth(from, SPAN[span] - 1) };
};

/** В отчёте копейки только мешают */
const rub = (kopecks: number) =>
    format.rub(Math.round(kopecks / 100) * 100 || 0);

const ROW =
    "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3 text-[15px] tabular-nums sm:grid-cols-[minmax(0,1fr)_72px_150px]";

const Amounts = ({
    amount,
    gross,
    minus,
    strong,
}: {
    amount: number;
    gross?: number;
    minus?: boolean;
    strong?: boolean;
}) => (
    <>
        <span className="hidden text-right text-[13px] text-muted sm:block">
            {gross && gross > 0 ? format.share(amount, gross) : ""}
        </span>
        <span
            className={cn(
                "text-right whitespace-nowrap",
                strong && "font-semibold",
                !minus && amount < 0 && "text-danger",
            )}
        >
            {minus && amount > 0 ? "−" : ""}
            {rub(amount)}
        </span>
    </>
);

const Total = ({
    label,
    amount,
    gross,
    main,
}: {
    label: string;
    amount: number;
    gross?: number;
    main?: boolean;
}) => (
    <div
        className={cn(
            ROW,
            "my-1 rounded-2xl bg-surface-2 px-4 font-semibold",
            main && "text-[17px]",
        )}
    >
        <span>{label}</span>
        <Amounts amount={amount} gross={gross} strong />
    </div>
);

const lineNote = (line: ReportLine) => {
    if (line.fact !== null) {
        return line.plan ? `Факт, по плану ${rub(line.plan)}` : "Факт за месяц";
    }
    if (line.plan === null || !line.spent) return null;
    return `Внесено расходов ${rub(line.spent)}`;
};

/** Строка отчёта, которая раскрывается на статьи */
const Group = ({
    label,
    amount,
    gross,
    lines,
    hint,
    defaultOpen = false,
}: {
    label: string;
    amount: number;
    gross: number;
    lines: ReportLine[];
    hint?: ReactNode;
    defaultOpen?: boolean;
}) => {
    const [open, setOpen] = useState(defaultOpen);
    const hasLines = lines.length > 0;
    return (
        <div className="border-b border-line-soft px-4">
            <button
                type="button"
                disabled={!hasLines}
                aria-expanded={hasLines ? open : undefined}
                onClick={() => setOpen(!open)}
                className={cn(
                    ROW,
                    "w-full text-left enabled:cursor-pointer enabled:hover:text-accent",
                )}
            >
                <span className="flex items-center gap-1.5">
                    {label}
                    {hasLines && (
                        <ChevronDown
                            size={15}
                            className={cn(
                                "text-muted transition-transform",
                                open && "rotate-180",
                            )}
                        />
                    )}
                </span>
                <Amounts amount={amount} gross={gross} minus />
            </button>
            {open && hasLines && (
                <ul className="pb-3">
                    {lines.map((line) => (
                        <li
                            key={line.key}
                            className={cn(
                                ROW,
                                "py-1.5 pl-4 text-[14px] text-muted",
                            )}
                        >
                            <span className="min-w-0">
                                {line.name}
                                {lineNote(line) && (
                                    <small className="block text-xs text-subtle">
                                        {lineNote(line)}
                                    </small>
                                )}
                            </span>
                            <Amounts amount={line.amount} gross={gross} minus />
                        </li>
                    ))}
                </ul>
            )}
            {hint}
        </div>
    );
};

const Plain = ({
    label,
    amount,
    gross,
}: {
    label: string;
    amount: number;
    gross?: number;
}) => (
    <div className={cn(ROW, "border-b border-line-soft px-4")}>
        <span>{label}</span>
        <Amounts amount={amount} gross={gross} minus />
    </div>
);

const Statement = ({ report }: { report: MonthReport }) => {
    const { gross } = report;
    const of = (...groups: ReportLine["group"][]) =>
        report.lines.filter((line) => groups.includes(line.group));
    return (
        <div>
            <div className={cn(ROW, "border-b border-line-soft px-4")}>
                <span>Выручка</span>
                <Amounts amount={report.revenue} />
            </div>
            <Plain
                label="Выплаты админам каналов"
                amount={report.channelCosts}
            />
            {report.directExpenses !== 0 && (
                <Plain label="Расходы по РК" amount={report.directExpenses} />
            )}
            <Total label="Валовая прибыль" amount={gross} gross={gross} main />
            <Group
                defaultOpen
                label="Постоянные расходы"
                amount={report.fixed}
                gross={gross}
                lines={of("fixed")}
            />
            <Group
                defaultOpen
                label="Переменные расходы"
                amount={report.variable}
                gross={gross}
                lines={of("variable")}
            />
            <Total label="EBITDA" amount={report.ebitda} gross={gross} main />
            <Plain
                label="Амортизация"
                amount={report.amortization}
                gross={gross}
            />
            {report.interest > 0 && (
                <Plain
                    label="Проценты по кредитам"
                    amount={report.interest}
                    gross={gross}
                />
            )}
            {report.vat !== 0 && (
                <Plain label="НДС" amount={report.vat} gross={gross} />
            )}
            {report.taxKnown ? (
                <Plain label="Налог" amount={report.tax} gross={gross} />
            ) : (
                <div className={cn(ROW, "border-b border-line-soft px-4")}>
                    <span>Налог</span>
                    <span className="text-right text-[13px] text-warning sm:col-span-2">
                        <Link
                            href="/admin/finance/settings"
                            className="underline underline-offset-4"
                        >
                            Не задан
                        </Link>
                    </span>
                </div>
            )}
            {report.taxUsdt !== 0 && (
                <Plain
                    label="Налог с USDT"
                    amount={report.taxUsdt}
                    gross={gross}
                />
            )}
            <Total
                label={
                    report.taxKnown
                        ? "Чистая прибыль"
                        : "Чистая прибыль до налога"
                }
                amount={report.net}
                gross={gross}
                main
            />
            <Group
                label="Отчисления в фонды"
                amount={report.reserves}
                gross={gross}
                lines={of("reserve", "debt")}
            />
            <Total
                label="Свободно после отчислений"
                amount={report.free}
                gross={gross}
            />
        </div>
    );
};

export const FinanceReport = () => {
    const { confirm } = useConfirm();
    const [span, setSpan] = useState<Span>("month");
    const [anchor, setAnchor] = useState(thisMonth);
    const [closing, setClosing] = useState(false);
    const { from, to } = rangeOf(span, anchor);
    const { data, isLoading, isError, isFetching } = useReport(from, to);
    const reopen = useCrmAction(crmApi.reopenMonth, {
        success: "Месяц открыт, отчисления вернулись на счёт",
    });

    const isLast = to >= thisMonth();
    const month = data?.months.length === 1 ? data.months[0] : null;
    const total = data?.total;

    const askReopen = (key: string) =>
        confirm({
            title: `Открыть ${monthLabel(key).toLowerCase()} заново?`,
            description:
                "Отчисления этого месяца вернутся из фондов на счёт. Внесённые суммы по статьям сохранятся.",
            confirmText: "Открыть",
            cancelText: "Назад",
            onConfirm: async () => {
                await reopen.mutateAsync(key).catch(() => undefined);
            },
        });

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                className="mb-1"
                title="Финансы"
                description={
                    data?.scope === "ip"
                        ? "Отчёт только по деньгам, которые пришли на ИП"
                        : "От выручки до чистой прибыли. Процент в строке считается от валовой"
                }
                actions={
                    data?.canClose && (
                        <AdminButton onClick={() => setClosing(true)}>
                            <Lock size={16} /> Закрыть месяц
                        </AdminButton>
                    )
                }
            />
            <FinanceTabs />

            <div
                className={cn(
                    "flex flex-wrap items-center gap-3 transition-opacity",
                    isFetching && "opacity-70",
                )}
            >
                <AdminSegmentedControl<Span>
                    aria-label="Период отчёта"
                    value={span}
                    onChange={setSpan}
                    options={[
                        { value: "month", label: "Месяц" },
                        { value: "quarter", label: "Квартал" },
                        { value: "year", label: "Год" },
                    ]}
                />
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        aria-label="Предыдущий период"
                        onClick={() => setAnchor(shiftMonth(from, -SPAN[span]))}
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-card text-muted shadow-card transition hover:text-ink active:scale-95"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <span className="min-w-[150px] px-2 text-center text-sm font-semibold whitespace-nowrap">
                        {formatReportPeriodLabel(
                            span,
                            `${from}-01`,
                            `${to}-01`,
                        )}
                    </span>
                    <button
                        type="button"
                        aria-label="Следующий период"
                        disabled={isLast}
                        onClick={() => setAnchor(shiftMonth(from, SPAN[span]))}
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-card text-muted shadow-card transition enabled:hover:text-ink enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
                {month && (
                    <AdminBadge tone={month.closed ? "positive" : "muted"}>
                        {month.closed
                            ? `Закрыт${month.closedBy ? `: ${month.closedBy}` : ""}`
                            : "Предварительно"}
                    </AdminBadge>
                )}
                {month?.closed && data?.canEdit && (
                    <button
                        type="button"
                        onClick={() => askReopen(month.month)}
                        className="cursor-pointer text-[13px] font-medium text-accent hover:text-accent-hover"
                    >
                        Открыть заново
                    </button>
                )}
            </div>

            {isLoading ? (
                <AdminLoading title="Считаем отчёт..." />
            ) : isError || !data || !total ? (
                <p className="py-20 text-center text-muted">
                    Не удалось загрузить отчёт
                </p>
            ) : (
                <>
                    {data.months
                        .filter((item) => item.drift !== 0)
                        .map((item) => (
                            <p
                                key={item.month}
                                className="rounded-card bg-warning-soft px-5 py-4 text-[15px] text-warning"
                            >
                                {monthLabel(item.month)}: после закрытия
                                изменились оплаты или расходы, EBITDA сейчас{" "}
                                {item.drift > 0 ? "больше" : "меньше"} на{" "}
                                {rub(Math.abs(item.drift))}. Чтобы учесть это,
                                откройте месяц и закройте снова.
                            </p>
                        ))}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <AdminMetricCard
                            label="Валовая прибыль"
                            value={rub(total.gross)}
                            hint={`${format.share(total.gross, total.revenue)} от выручки`}
                        />
                        <AdminMetricCard
                            label="EBITDA"
                            value={rub(total.ebitda)}
                            hint={
                                total.ebitda < 0
                                    ? `До нуля не хватает ${rub(-total.ebitda)} валовой`
                                    : "После постоянных и переменных расходов"
                            }
                            hintTone={total.ebitda < 0 ? "negative" : "neutral"}
                        />
                        <AdminMetricCard
                            emphasis
                            label={
                                total.taxKnown
                                    ? "Чистая прибыль"
                                    : "Чистая прибыль до налога"
                            }
                            value={rub(total.net)}
                            hint={
                                total.taxKnown
                                    ? `${format.share(total.net, total.revenue)} от выручки`
                                    : "Налог ещё не задан в настройках"
                            }
                        />
                        <AdminMetricCard
                            label="Свободно после отчислений"
                            value={rub(total.free)}
                            hint={`В фонды ${rub(total.reserves)}`}
                            hintTone={total.free < 0 ? "negative" : "neutral"}
                        />
                    </div>

                    <AdminCard className="p-3 md:p-4">
                        <Statement report={total} />
                    </AdminCard>

                    {data.months.length > 1 && (
                        <AdminCard className="overflow-x-auto p-4 md:p-5">
                            <table className="w-full min-w-[560px] text-[15px] tabular-nums">
                                <thead>
                                    <tr className="text-[13px] text-muted">
                                        <th className="pb-2 text-left font-medium">
                                            Месяц
                                        </th>
                                        <th className="pb-2 text-right font-medium">
                                            Выручка
                                        </th>
                                        <th className="pb-2 text-right font-medium">
                                            Валовая
                                        </th>
                                        <th className="pb-2 text-right font-medium">
                                            EBITDA
                                        </th>
                                        <th className="pb-2 text-right font-medium">
                                            Чистая
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.months.map((item) => (
                                        <tr
                                            key={item.month}
                                            className="border-t border-line-soft"
                                        >
                                            <td className="py-3">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSpan("month");
                                                        setAnchor(item.month);
                                                    }}
                                                    className="cursor-pointer font-medium hover:text-accent"
                                                >
                                                    {monthLabel(item.month)}
                                                </button>
                                                {!item.closed && (
                                                    <small className="block text-xs text-muted">
                                                        не закрыт
                                                    </small>
                                                )}
                                            </td>
                                            {[
                                                item.report.revenue,
                                                item.report.gross,
                                                item.report.ebitda,
                                                item.report.net,
                                            ].map((value, index) => (
                                                <td
                                                    key={index}
                                                    className={cn(
                                                        "py-3 pl-4 text-right whitespace-nowrap",
                                                        value < 0 &&
                                                            "text-danger",
                                                    )}
                                                >
                                                    {rub(value)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </AdminCard>
                    )}
                </>
            )}

            {closing && month && (
                <CloseMonthModal
                    month={month.month}
                    report={month.report}
                    onClose={() => setClosing(false)}
                />
            )}
        </div>
    );
};
