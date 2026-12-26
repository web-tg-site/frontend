"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { REPORT_PERIOD_KEYS } from "./types";
import type { ReportPeriodKey, ReportPeriodState } from "./types";
import { todayMskIso } from "./format";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * RU: Период отчёта хранится в адресе (?period=&offset=&from=&to=), как в OVEL CRM:
 * RU: страницу можно обновить или отправить ссылкой. По умолчанию — текущий месяц.
 * EN: Report period stored in URL search params.
 */
export const useReportPeriodSearchParams = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const state = useMemo<ReportPeriodState>(() => {
        const rawPeriod = searchParams.get("period");
        const period = REPORT_PERIOD_KEYS.includes(rawPeriod as ReportPeriodKey)
            ? (rawPeriod as ReportPeriodKey)
            : "month";
        const offset = Number.parseInt(searchParams.get("offset") ?? "0", 10);
        const from = searchParams.get("from") ?? "";
        const to = searchParams.get("to") ?? "";

        if (period === "custom") {
            const today = todayMskIso();
            return {
                period,
                offset: Number.isFinite(offset) ? offset : 0,
                from: ISO_DATE.test(from) ? from : `${today.slice(0, 8)}01`,
                to: ISO_DATE.test(to) ? to : today,
            };
        }

        return {
            period,
            offset: period === "all" || !Number.isFinite(offset) ? 0 : offset,
        };
    }, [searchParams]);

    const setState = useCallback(
        (next: ReportPeriodState) => {
            const params = new URLSearchParams(searchParams.toString());
            params.delete("period");
            params.delete("offset");
            params.delete("from");
            params.delete("to");

            if (next.period !== "month") params.set("period", next.period);
            if (next.period !== "all" && next.offset !== 0) {
                params.set("offset", String(next.offset));
            }
            if (next.period === "custom") {
                if (next.from) params.set("from", next.from);
                if (next.to) params.set("to", next.to);
            }

            const query = params.toString();
            router.replace(query ? `${pathname}?${query}` : pathname, {
                scroll: false,
            });
        },
        [pathname, router, searchParams],
    );

    return { state, setState };
};
