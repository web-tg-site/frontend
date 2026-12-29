"use client";

import { Check } from "lucide-react";
import { cn } from "@/shared/utils";

/**
 * RU: Выбор нескольких вариантов капсулами: нажал — выбрано (чёрная капсула с галочкой).
 * EN: Multi-select as toggleable pills.
 */
export const AdminChoiceChips = ({
    options,
    value,
    onChange,
    error,
}: {
    options: readonly string[];
    value: string[];
    onChange: (value: string[]) => void;
    error?: string;
}) => (
    <div>
        <div className="flex flex-wrap gap-2">
            {options.map((option) => {
                const on = value.includes(option);
                return (
                    <button
                        key={option}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                            onChange(
                                on
                                    ? value.filter((item) => item !== option)
                                    : [...value, option],
                            )
                        }
                        className={cn(
                            "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium transition duration-200 active:scale-97",
                            on
                                ? "bg-ink text-on-ink"
                                : "bg-surface-2 text-ink hover:bg-surface-3",
                        )}
                    >
                        {on && <Check size={15} strokeWidth={2.6} />}
                        {option}
                    </button>
                );
            })}
        </div>
        {error && <p className="mt-2 px-1 text-sm text-danger">{error}</p>}
    </div>
);
