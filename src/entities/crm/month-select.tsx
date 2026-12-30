"use client";

import { AdminSelect } from "@/shared/admin";
import {
    formatReportPeriodLabel,
    todayMskIso,
} from "@/shared/lib/report-period";

/** «Январь 2027» из 2027-01 */
export const monthLabel = (month: string) =>
    formatReportPeriodLabel("month", `${month}-01`, `${month}-01`);

/** «11.2026» из 2026-11 */
export const monthShort = (month: string) =>
    month.slice(0, 7).split("-").reverse().join(".");

export const shiftMonth = (month: string, count: number) => {
    const [year, number] = month.split("-").map(Number);
    return new Date(Date.UTC(year, number - 1 + count, 1))
        .toISOString()
        .slice(0, 7);
};

export const thisMonth = () => todayMskIso().slice(0, 7);

/** Выбор месяца, с которого действует ставка или статья */
export const MonthSelect = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (month: string) => void;
}) => {
    const now = thisMonth();
    const months = Array.from({ length: 25 }, (_, index) =>
        shiftMonth(now, index - 12),
    );
    if (value && !months.includes(value)) months.unshift(value);
    return (
        <AdminSelect
            placeholder="Выберите месяц"
            value={value}
            options={months.map((month) => ({
                value: month,
                label: monthLabel(month),
            }))}
            onChange={(next) => next && onChange(String(next))}
        />
    );
};
