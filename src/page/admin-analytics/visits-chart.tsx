"use client";

import { useState } from "react";
import { format, type SiteAnalytics } from "@/entities/crm";
import { cn } from "@/shared/utils";

const HEIGHT = 180;
const MAX_LABELS = 7;

const shortDate = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
});
const label = (iso: string) => shortDate.format(new Date(`${iso}T00:00:00Z`));

/** Столбики посетителей по дням; при наведении — визиты и заявки за день. */
export const VisitsChart = ({ days }: { days: SiteAnalytics["byDay"] }) => {
    const [active, setActive] = useState<number | null>(null);
    const max = Math.max(1, ...days.map((day) => day.visitors));
    const labelEvery = Math.max(1, Math.ceil(days.length / MAX_LABELS));
    const current = active === null ? undefined : days[active];

    return (
        <figure>
            <div
                className="relative flex items-end gap-[2px] border-b border-line"
                style={{ height: HEIGHT }}
                onMouseLeave={() => setActive(null)}
            >
                {days.map((day, index) => (
                    <button
                        key={day.date}
                        type="button"
                        aria-label={`${label(day.date)}: посетителей ${day.visitors}, визитов ${day.visits}, заявок ${day.leads}`}
                        className="flex h-full min-w-0 flex-1 items-end justify-center focus:outline-none"
                        onMouseEnter={() => setActive(index)}
                        onFocus={() => setActive(index)}
                        onBlur={() => setActive(null)}
                    >
                        <span
                            className={cn(
                                "block w-full max-w-10 rounded-t-[4px] bg-accent transition-opacity duration-150",
                                active !== null &&
                                    active !== index &&
                                    "opacity-45",
                            )}
                            style={{
                                height: `${(day.visitors / max) * 100}%`,
                                minHeight: day.visitors > 0 ? 2 : 0,
                            }}
                        />
                    </button>
                ))}

                {current && active !== null && (
                    <div
                        role="status"
                        className="pointer-events-none absolute top-0 z-10 min-w-[140px] -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-xs text-on-ink shadow-card"
                        style={{
                            left: `clamp(70px, ${((active + 0.5) / days.length) * 100}%, calc(100% - 70px))`,
                        }}
                    >
                        <p className="mb-1 font-semibold">
                            {label(current.date)}
                        </p>
                        <p>Посетители: {format.count(current.visitors)}</p>
                        <p>Визиты: {format.count(current.visits)}</p>
                        <p>Заявки: {format.count(current.leads)}</p>
                    </div>
                )}
            </div>

            <div className="mt-2 flex gap-[2px] text-xs text-muted">
                {days.map((day, index) => (
                    <span
                        key={day.date}
                        className={cn(
                            "min-w-0 flex-1 whitespace-nowrap",
                            days.length <= MAX_LABELS && "text-center",
                        )}
                    >
                        {index % labelEvery === 0 ? label(day.date) : ""}
                    </span>
                ))}
            </div>
        </figure>
    );
};
