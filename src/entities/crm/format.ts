import { formatRubKopecks } from "@/shared/lib/report-period";

export const rub = formatRubKopecks;

export const count = (value: number) =>
    new Intl.NumberFormat("ru-RU").format(value);

export const percent = (value: number | null) =>
    value === null
        ? "—"
        : `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 }).format(value)} %`;

/** 2026-12-26 → 26.12.2026 */
export const day = (iso: string) => iso.split("-").reverse().join(".");

const dayTime = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Moscow",
});

/** Момент времени по Москве: «26 дек., 17:55» */
export const moment = (iso: string) => dayTime.format(new Date(iso));

/** Маржа в процентах от суммы: 30 000 из 300 000 → «10 %» */
export const share = (part: number, whole: number) =>
    whole ? percent(Math.round((part / whole) * 1000) / 10) : "—";
