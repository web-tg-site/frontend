import type {
    ReportPeriodKey,
    ReportPeriodResponse,
    ReportPeriodState,
} from "./types";

const MONTHS = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
];
const QUARTERS = ["I", "II", "III", "IV"];

const shortDate = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
});

const parseIso = (value: string) => {
    const [year, month, day] = value.split("-").map(Number);
    return { year, month: month - 1, day };
};

/** RU: «1 дек.», для другого года — «1 дек. 2025». */
const formatShortIso = (value: string, currentYear: number) => {
    const { year, month, day } = parseIso(value);
    const label = shortDate.format(new Date(Date.UTC(year, month, day)));
    return year === currentYear ? label : `${label} ${year}`;
};

/**
 * RU: Подпись периода: «Декабрь 2026», «IV квартал 2026», «2026», «Всё время», «1 дек. – 10 дек.».
 * EN: Human-readable period label.
 */
export const formatReportPeriodLabel = (
    key: ReportPeriodKey,
    fromDate: string | null,
    toDate: string | null,
    currentYear = new Date().getFullYear(),
): string => {
    if (key === "all" || !fromDate || !toDate) {
        return "Всё время";
    }

    const { year, month } = parseIso(fromDate);

    switch (key) {
        case "month":
            return `${MONTHS[month]} ${year}`;
        case "quarter":
            return `${QUARTERS[Math.floor(month / 3)]} квартал ${year}`;
        case "year":
            return String(year);
        default:
            return `${formatShortIso(fromDate, currentYear)} – ${formatShortIso(toDate, currentYear)}`;
    }
};

/** RU: Название сравнения с прошлым периодом. */
export const PREVIOUS_PERIOD_LABELS: Record<ReportPeriodKey, string> = {
    month: "к прошлому месяцу",
    quarter: "к прошлому кварталу",
    year: "к прошлому году",
    custom: "к прошлому периоду",
    all: "",
};

/** RU: «к прошлому месяцу», а пока период идёт — «к 1–27 нояб.»: сравниваем те же дни. */
export const formatPreviousPeriod = ({
    key,
    previousDays,
}: ReportPeriodResponse): string => {
    if (!previousDays) return PREVIOUS_PERIOD_LABELS[key];

    const from = parseIso(previousDays.from);
    const to = parseIso(previousDays.to);
    const end = formatShortIso(previousDays.to, to.year);
    if (from.month !== to.month) {
        return `к ${formatShortIso(previousDays.from, to.year)} – ${end}`;
    }
    return from.day === to.day ? `к ${end}` : `к ${from.day}–${end}`;
};

/**
 * RU: Изменение к прошлому периоду: «+12,5 % к прошлому месяцу». null — нет базы.
 * EN: Formats a percent change.
 */
export const formatChangePercent = (
    value: number | null,
    period: ReportPeriodResponse,
): string | null => {
    if (period.key === "all") {
        return null;
    }

    if (value === null) {
        return "Нет базы для сравнения";
    }

    const sign = value > 0 ? "+" : "";
    const number = new Intl.NumberFormat("ru-RU", {
        maximumFractionDigits: 1,
    }).format(value);

    return `${sign}${number} % ${formatPreviousPeriod(period)}`;
};

/**
 * RU: Процент изменения на клиенте (для финансов): прошлый 0 → 0 или null.
 * EN: Client-side percent change.
 */
export const calcChangePercent = (
    current: number,
    previous: number,
): number | null => {
    if (previous === 0) {
        return current === 0 ? 0 : null;
    }

    return Math.round(((current - previous) / Math.abs(previous)) * 1000) / 10;
};

/** RU: Параметры запроса для бэкенда. */
export const toReportPeriodParams = (state: ReportPeriodState) => ({
    period: state.period,
    ...(state.period !== "all" &&
        state.offset !== 0 && { offset: state.offset }),
    ...(state.period === "custom" && { from: state.from, to: state.to }),
});

/** RU: Сумма в копейках → «12 345,50 ₽». */
export const formatRubKopecks = (kopecks: number): string =>
    new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
        minimumFractionDigits: kopecks % 100 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(kopecks / 100);

/** RU: Доллары → «$12,40». */
export const formatUsd = (usd: number): string =>
    new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    }).format(usd);

/** RU: Сегодня по Москве, YYYY-MM-DD. */
export const todayMskIso = (now = new Date()): string =>
    new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
