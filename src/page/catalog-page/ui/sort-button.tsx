"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowDownWideNarrow,
    ArrowUpDown,
    ArrowUpNarrowWide,
    Check,
} from "lucide-react";
import { cn } from "@/shared/utils";

export type SortOrder = "default" | "desc" | "asc";

const OPTIONS: { value: SortOrder; label: string; hint: string }[] = [
    { value: "default", label: "Как в каталоге", hint: "Без сортировки" },
    {
        value: "desc",
        label: "Больше подписчиков",
        hint: "От крупных к небольшим",
    },
    {
        value: "asc",
        label: "Меньше подписчиков",
        hint: "От небольших к крупным",
    },
];

const ICONS = {
    default: ArrowUpDown,
    desc: ArrowDownWideNarrow,
    asc: ArrowUpNarrowWide,
};

const SHORT: Record<SortOrder, string> = {
    default: "Сортировка",
    desc: "Подписчики: больше",
    asc: "Подписчики: меньше",
};

interface SortButtonProps {
    value: SortOrder;
    onChange: (value: SortOrder) => void;
    disabled?: boolean;
}

export const SortButton = ({ value, onChange, disabled }: SortButtonProps) => {
    const [open, setOpen] = useState(false);
    const Icon = ICONS[value];
    const active = value !== "default";

    return (
        <div className="relative">
            <button
                type="button"
                disabled={disabled}
                onClick={() => setOpen((o) => !o)}
                aria-label={SHORT[value]}
                className={cn(
                    "cursor-pointer inline-flex items-center gap-2.5 lg:px-6 sm:px-3 px-2.5 lg:py-3 py-2 rounded-full border border-white transition-all duration-300 outline-none select-none text-base font-medium",
                    active || open
                        ? "bg-white text-black"
                        : "bg-transparent text-white hover:bg-white hover:text-black",
                    disabled && "opacity-50 cursor-not-allowed",
                )}
            >
                <Icon
                    className="lg:w-5 sm:w-3 w-4 lg:h-5 sm:h-3 h-4"
                    strokeWidth={2}
                />
                <span className="whitespace-nowrap max-sm:hidden">
                    {SHORT[value]}
                </span>
            </button>

            <AnimatePresence>
                {open && (
                    <>
                        <div
                            className="fixed inset-0 z-40 max-sm:bg-black/50"
                            onClick={() => setOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{ duration: 0.18 }}
                            className="absolute right-0 top-full mt-2 z-50 w-72 max-sm:fixed max-sm:inset-x-3 max-sm:top-auto max-sm:bottom-3 max-sm:w-auto rounded-3xl bg-white p-2 text-black shadow-[0_20px_60px_rgba(0,0,0,0.35)]"
                        >
                            {OPTIONS.map((o) => {
                                const OIcon = ICONS[o.value];
                                const selected = o.value === value;
                                return (
                                    <button
                                        key={o.value}
                                        type="button"
                                        onClick={() => {
                                            onChange(o.value);
                                            setOpen(false);
                                        }}
                                        className={cn(
                                            "cursor-pointer flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                                            selected
                                                ? "bg-black/[0.06]"
                                                : "hover:bg-black/[0.04]",
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                                                selected
                                                    ? "bg-black text-white"
                                                    : "bg-black/[0.06] text-black",
                                            )}
                                        >
                                            <OIcon
                                                className="h-4 w-4"
                                                strokeWidth={2}
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[15px] font-medium leading-tight">
                                                {o.label}
                                            </span>
                                            <span className="block text-[13px] text-black/50 leading-tight mt-0.5">
                                                {o.hint}
                                            </span>
                                        </span>
                                        {selected && (
                                            <Check
                                                className="h-4 w-4 shrink-0"
                                                strokeWidth={2.5}
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
