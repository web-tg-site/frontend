"use client";

import { useState } from "react";
import {
    crmApi,
    format,
    monthLabel,
    useCostItems,
    useCrmAction,
    type MonthReport,
    type ReportLine,
} from "@/entities/crm";
import { AdminInput, AdminModal } from "@/shared/admin";
import { getErrorMessage, parseRubles, toRublesInput } from "@/shared/utils";

const SECTIONS: { title: string; groups: ReportLine["group"][] }[] = [
    { title: "Постоянные расходы", groups: ["fixed"] },
    { title: "Переменные расходы", groups: ["variable"] },
    { title: "Амортизация и проценты", groups: ["amortization", "interest"] },
];

/** Факт по статьям: подставлен расчёт, правят только то, что отличается */
export const CloseMonthModal = ({
    month,
    report,
    onClose,
}: {
    month: string;
    report: MonthReport;
    onClose: () => void;
}) => {
    const { data: items } = useCostItems();
    // Резерв сам не расход: спрашиваем, сколько по нему потратили на деле
    const lines = report.lines.flatMap((line) => {
        if (line.itemId === null || line.group === "debt") return [];
        if (line.group !== "reserve") return [line];
        return report.lines.some((l) => l.key === `${line.key}-spent`)
            ? []
            : [
                  {
                      ...line,
                      key: `${line.key}-spent`,
                      group: "variable" as const,
                      plan: null,
                      amount: 0,
                  },
              ];
    });
    const [values, setValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(
            lines.map((line) => [line.key, toRublesInput(line.amount)]),
        ),
    );
    const [showErrors, setShowErrors] = useState(false);

    const close = useCrmAction(crmApi.closeMonth, {
        success: `${monthLabel(month)}: месяц закрыт`,
        silentError: true,
        onDone: onClose,
    });

    const sumOf = (line: ReportLine) =>
        values[line.key]?.trim() ? parseRubles(values[line.key]) : 0;
    const isValid = lines.every((line) => (sumOf(line) ?? -1) >= 0);
    const ebitda =
        report.ebitda -
        lines
            .filter((line) => ["fixed", "variable"].includes(line.group))
            .reduce((a, line) => a + (sumOf(line) ?? 0) - line.amount, 0);

    const submit = () => {
        setShowErrors(true);
        if (!isValid) return;
        close.mutate({
            month,
            facts: Object.fromEntries(
                lines
                    .filter(
                        (line) =>
                            line.fact !== null || sumOf(line) !== line.amount,
                    )
                    .map((line) => [String(line.itemId), sumOf(line) ?? 0]),
            ),
        });
    };

    const auto = report.lines.filter((line) => line.itemId === null);
    const reserves = report.lines.filter((line) =>
        ["reserve", "debt"].includes(line.group),
    );
    const withoutFund = reserves.filter((line) => {
        const item = items?.items.find((i) => i.id === line.itemId);
        return item && !item.fundId && !item.offbookFundId;
    });

    return (
        <AdminModal
            isOpen
            title={`Закрыть ${monthLabel(month).toLowerCase()}`}
            confirmText="Закрыть месяц"
            error={getErrorMessage(close.error)}
            loading={close.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <p className="text-[15px] text-muted">
                Суммы уже посчитаны. Исправьте только то, что вышло иначе. После
                закрытия цифры месяца не меняются.
            </p>
            {SECTIONS.map((section) => {
                const rows = lines.filter((line) =>
                    section.groups.includes(line.group),
                );
                const ready = section.groups.includes("variable") ? auto : [];
                if (!rows.length && !ready.length) return null;
                return (
                    <section key={section.title} className="mt-3">
                        <h4 className="mb-2 text-[15px] font-semibold">
                            {section.title}
                        </h4>
                        <div className="grid gap-2">
                            {rows.map((line) => (
                                <label
                                    key={line.key}
                                    className="grid grid-cols-[minmax(0,1fr)_170px] items-center gap-4"
                                >
                                    <span className="min-w-0 text-[15px]">
                                        {line.name}
                                        {line.plan !== null &&
                                            line.plan > 0 && (
                                                <small className="block text-xs text-muted">
                                                    по плану{" "}
                                                    {format.rub(line.plan)}
                                                </small>
                                            )}
                                    </span>
                                    <AdminInput
                                        inputMode="decimal"
                                        placeholder="0"
                                        aria-label={`${line.name}, ₽`}
                                        value={values[line.key] ?? ""}
                                        onChange={(event) =>
                                            setValues({
                                                ...values,
                                                [line.key]: event.target.value,
                                            })
                                        }
                                        error={
                                            showErrors &&
                                            (sumOf(line) ?? -1) < 0
                                                ? "Сумма числом"
                                                : undefined
                                        }
                                    />
                                </label>
                            ))}
                            {ready.map((line) => (
                                <div
                                    key={line.key}
                                    className="flex justify-between gap-4 py-1.5 text-[15px] text-muted tabular-nums"
                                >
                                    <span>{line.name}</span>
                                    <span>{format.rub(line.amount)}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                );
            })}
            <div className="mt-3 flex justify-between gap-4 rounded-2xl bg-surface-2 px-4 py-3 text-[15px] font-semibold tabular-nums">
                <span>EBITDA</span>
                <span className={ebitda < 0 ? "text-danger" : undefined}>
                    {format.rub(ebitda)}
                </span>
            </div>
            {reserves.length > 0 && (
                <div className="rounded-2xl bg-surface-2 px-4 py-3 text-[14px]">
                    <b className="font-semibold">Уйдёт в фонды</b>
                    {reserves.map((line) => (
                        <div
                            key={line.key}
                            className="mt-1 flex justify-between gap-4 text-muted tabular-nums"
                        >
                            <span>
                                {line.name}
                                {withoutFund.includes(line) &&
                                    " · фонд не выбран"}
                            </span>
                            <span>{format.rub(line.amount)}</span>
                        </div>
                    ))}
                    {withoutFund.length > 0 && (
                        <p className="mt-2 text-[13px] text-warning">
                            Без фонда деньги останутся на счёте. Фонд выбирают
                            на вкладке «Статьи расходов».
                        </p>
                    )}
                </div>
            )}
        </AdminModal>
    );
};
