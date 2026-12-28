"use client";

import { Bitcoin, Building2, CreditCard } from "lucide-react";
import { cn } from "@/shared/utils";
import { PAY_METHODS } from "./config";
import type { PayMethod } from "./types";

const METHOD_TILES: Record<
    PayMethod,
    { icon: typeof Building2; hint: string }
> = {
    ip: { icon: Building2, hint: "На расчётный счёт ИП" },
    card: { icon: CreditCard, hint: "Переводом на карту" },
    usdt: { icon: Bitcoin, hint: "Криптовалютой" },
};

/** Куда платит клиент: крупные плитки, чтобы выбор было видно сразу */
export const PayMethodPicker = ({
    value,
    methods,
    compact = false,
    onChange,
}: {
    /** В узком окне без подписей под названием */
    compact?: boolean;
    value: PayMethod;
    methods: PayMethod[];
    onChange: (value: PayMethod) => void;
}) => (
    <div
        role="radiogroup"
        aria-label="Куда платит клиент"
        className="grid gap-2 sm:grid-cols-3"
    >
        {methods.map((method) => {
            const { icon: Icon, hint } = METHOD_TILES[method];
            const active = value === method;
            return (
                <button
                    key={method}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChange(method)}
                    className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-[16px] border-2 px-4 py-3 text-left transition duration-200 active:scale-[0.98]",
                        active
                            ? "border-accent bg-accent-soft"
                            : "border-transparent bg-surface-2 hover:border-line",
                    )}
                >
                    <span
                        className={cn(
                            "grid h-9 w-9 shrink-0 place-items-center rounded-full transition duration-200",
                            active
                                ? "bg-accent text-white"
                                : "bg-surface-2 text-muted",
                        )}
                    >
                        <Icon size={17} />
                    </span>
                    <span className="min-w-0">
                        <b
                            className={cn(
                                "block text-[15px] font-semibold",
                                active ? "text-accent" : "text-ink",
                            )}
                        >
                            {PAY_METHODS[method]}
                        </b>
                        {!compact && (
                            <small className="block truncate text-xs text-muted">
                                {hint}
                            </small>
                        )}
                    </span>
                </button>
            );
        })}
    </div>
);
