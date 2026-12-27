export const REPORT_PERIOD_KEYS = [
    "month",
    "quarter",
    "year",
    "all",
    "custom",
] as const;

export type ReportPeriodKey = (typeof REPORT_PERIOD_KEYS)[number];

/**
 * RU: Выбранный период отчёта (состояние фильтра и параметры запроса).
 * EN: Selected report period (filter state and query params).
 */
export interface ReportPeriodState {
    period: ReportPeriodKey;
    offset: number;
    /** RU: YYYY-MM-DD, только для custom. */
    from?: string;
    /** RU: YYYY-MM-DD, только для custom. */
    to?: string;
}

/** RU: Период, как его вернул бэкенд (даты по Москве). */
export interface ReportPeriodResponse {
    key: ReportPeriodKey;
    offset: number;
    fromDate: string | null;
    toDate: string | null;
    hasPrevious: boolean;
    /** RU: Пока период идёт, сравниваем с этими днями прошлого; иначе null. */
    previousDays: { from: string; to: string } | null;
}
