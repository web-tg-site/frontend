"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/shared/utils";
import { AdminSlidingPill } from "./admin-sliding-pill";

export interface AdminSegmentedOption<T extends string | number> {
    value: T;
    label: ReactNode;
    icon?: ReactNode;
}

interface AdminSegmentedControlProps<T extends string | number> {
    options: readonly AdminSegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
    /** RU: radiogroup — выбор значения (период, фильтр), tablist — вкладки раздела. */
    role?: "radiogroup" | "tablist";
    "aria-label"?: string;
    /** RU: md — как верхнее меню; sm — компактный, для форм и карточек. */
    size?: "md" | "sm";
    /** RU: card — белая капсула с тенью; muted — серая подложка внутри карточки. */
    tone?: "card" | "muted";
    disabled?: boolean;
    className?: string;
}

const SIZE_CLASSES = {
    md: { track: "p-[5px]", item: "h-[34px] px-4 text-[13px]" },
    sm: { track: "p-1", item: "h-7 px-3 text-xs" },
} as const;

/**
 * RU: ЕДИНЫЙ переключатель-капсула админки (фильтры, вкладки, период): чёрная
 * RU: подложка переезжает между пунктами так же, как в верхнем меню (AdminSlidingPill).
 * RU: Подложка едет сразу по клику, не дожидаясь, пока родитель обновит значение
 * RU: (например, через адрес страницы), — иначе переключение «дёргается».
 * RU: Ширина пунктов не зависит от активного — капсула не меняет размер.
 * EN: The single segmented capsule control with the shared sliding pill and optimistic selection.
 */
export const AdminSegmentedControl = <T extends string | number>({
    options,
    value,
    onChange,
    role = "radiogroup",
    "aria-label": ariaLabel,
    size = "md",
    tone = "card",
    disabled,
    className,
}: AdminSegmentedControlProps<T>) => {
    const layoutId = useId();
    // RU: Оптимистичный выбор действует, пока внешнее значение не поменялось.
    const [optimistic, setOptimistic] = useState<{ from: T; to: T } | null>(
        null,
    );
    const shown =
        optimistic && optimistic.from === value ? optimistic.to : value;
    const isTabs = role === "tablist";
    const sizes = SIZE_CLASSES[size];

    const select = (next: T) => {
        if (next === shown) {
            return;
        }
        setOptimistic({ from: value, to: next });
        onChange(next);
    };

    return (
        <div
            role={role}
            aria-label={ariaLabel}
            className={cn(
                "no-scrollbar flex w-fit max-w-full flex-none gap-0.5 overflow-x-auto rounded-full",
                sizes.track,
                tone === "card" ? "bg-card shadow-card" : "bg-surface-2",
                className,
            )}
        >
            {options.map((option) => {
                const isActive = option.value === shown;

                return (
                    <button
                        key={String(option.value)}
                        type="button"
                        role={isTabs ? "tab" : "radio"}
                        aria-selected={isTabs ? isActive : undefined}
                        aria-checked={isTabs ? undefined : isActive}
                        disabled={disabled}
                        onClick={() => select(option.value)}
                        className={cn(
                            "relative z-[1] flex flex-none cursor-pointer items-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors duration-300 ease-soft disabled:cursor-not-allowed disabled:opacity-60",
                            sizes.item,
                            isActive
                                ? "text-on-ink"
                                : "text-muted hover:text-ink",
                        )}
                    >
                        {isActive && <AdminSlidingPill layoutId={layoutId} />}
                        {option.icon}
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
};
