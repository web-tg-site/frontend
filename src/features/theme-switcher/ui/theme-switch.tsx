"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/shared/utils";
import { THEMES, switchTheme, useTheme } from "@/shared/lib/theme";

/**
 * RU: Пара «солнце / луна» для боковой панели (как в OVEL CRM).
 * EN: Sun / moon pair for the side rail.
 */
export const ThemeSwitch = ({ className }: { className?: string }) => {
    const theme = useTheme();

    return (
        <div
            role="group"
            aria-label="Тема оформления"
            className={cn("flex flex-col gap-1", className)}
        >
            {THEMES.map(({ value, label }) => {
                const Icon = value === "light" ? Sun : Moon;
                const active = theme === value;

                return (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={active}
                        aria-label={label}
                        title={label}
                        onClick={(event) => {
                            if (active) return;
                            const rect =
                                event.currentTarget.getBoundingClientRect();
                            switchTheme(value, {
                                x: rect.left + rect.width / 2,
                                y: rect.top + rect.height / 2,
                            });
                        }}
                        className={cn(
                            "grid h-[38px] w-[38px] cursor-pointer place-items-center rounded-full transition duration-300 ease-soft active:scale-92",
                            active
                                ? "bg-ink text-on-ink"
                                : "text-muted hover:bg-surface-2 hover:text-ink",
                        )}
                    >
                        <Icon size={18} />
                    </button>
                );
            })}
        </div>
    );
};
