"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/shared/utils";
import { AdminSegmentedControl } from "./admin-segmented-control";
import { formatReportPeriodLabel } from "@/shared/lib/report-period";
import type {
    ReportPeriodKey,
    ReportPeriodResponse,
    ReportPeriodState,
} from "@/shared/lib/report-period";

const OPTIONS: { value: ReportPeriodKey; label: string }[] = [
    { value: "month", label: "Месяц" },
    { value: "quarter", label: "Квартал" },
    { value: "year", label: "Год" },
    { value: "all", label: "Всё время" },
    { value: "custom", label: "Свой период" },
];

interface AdminPeriodPickerProps {
    value: ReportPeriodState;
    onChange: (value: ReportPeriodState) => void;
    /** RU: Период из ответа бэкенда — по нему пишется подпись (даты по Москве). */
    resolved?: ReportPeriodResponse;
    pending?: boolean;
    className?: string;
}

const dateInputClass =
    "h-10 rounded-full border border-line bg-card px-4 text-sm font-medium text-ink outline-none transition focus:border-ink";

/**
 * RU: Фильтр периода как в OVEL CRM: месяц, квартал, год, всё время, свой период
 * RU: и стрелки для перехода к соседним периодам.
 * EN: Period filter with segmented options and prev/next navigation.
 */
export const AdminPeriodPicker = ({
    value,
    onChange,
    resolved,
    pending,
    className,
}: AdminPeriodPickerProps) => {
    const canNavigate = value.period !== "all";
    const label = resolved
        ? formatReportPeriodLabel(
              resolved.key,
              resolved.fromDate,
              resolved.toDate,
          )
        : "…";

    const select = (period: ReportPeriodKey) => {
        if (period === value.period) {
            return;
        }

        if (period === "custom") {
            // RU: Свой период стартует с дат текущего выбора, их можно поправить.
            onChange({
                period,
                offset: 0,
                from: resolved?.fromDate ?? value.from,
                to: resolved?.toDate ?? value.to,
            });
            return;
        }

        onChange({ period, offset: 0 });
    };

    return (
        <div
            className={cn(
                "mb-5 flex flex-wrap items-center gap-3 transition-opacity",
                pending && "opacity-70",
                className,
            )}
        >
            <AdminSegmentedControl
                aria-label="Период"
                options={OPTIONS}
                value={value.period}
                onChange={select}
            />

            {canNavigate && (
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        aria-label="Предыдущий период"
                        onClick={() =>
                            onChange({ ...value, offset: value.offset - 1 })
                        }
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-card text-muted shadow-card transition hover:text-ink active:scale-95"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <span className="min-w-[150px] px-2 text-center text-sm font-semibold whitespace-nowrap text-ink tabular-nums">
                        {label}
                    </span>
                    <button
                        type="button"
                        aria-label="Следующий период"
                        onClick={() =>
                            onChange({ ...value, offset: value.offset + 1 })
                        }
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-card text-muted shadow-card transition hover:text-ink active:scale-95"
                    >
                        <ChevronRight size={16} />
                    </button>
                    {value.offset !== 0 && (
                        <button
                            type="button"
                            onClick={() => onChange({ ...value, offset: 0 })}
                            className="ml-1 cursor-pointer text-[13px] font-medium text-accent hover:text-accent-hover"
                        >
                            {value.period === "custom"
                                ? "К выбранным датам"
                                : "К текущему"}
                        </button>
                    )}
                </div>
            )}

            {value.period === "custom" && value.offset === 0 && (
                <div className="flex items-center gap-2">
                    <input
                        type="date"
                        aria-label="С даты"
                        value={value.from ?? ""}
                        max={value.to || undefined}
                        onChange={(event) =>
                            event.target.value &&
                            onChange({ ...value, from: event.target.value })
                        }
                        className={dateInputClass}
                    />
                    <span aria-hidden="true" className="text-muted">
                        –
                    </span>
                    <input
                        type="date"
                        aria-label="По дату"
                        value={value.to ?? ""}
                        min={value.from || undefined}
                        onChange={(event) =>
                            event.target.value &&
                            onChange({ ...value, to: event.target.value })
                        }
                        className={dateInputClass}
                    />
                </div>
            )}
        </div>
    );
};
