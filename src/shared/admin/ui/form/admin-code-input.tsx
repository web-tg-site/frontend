"use client";

import { useRef, useState } from "react";
import { cn } from "@/shared/utils";

interface AdminCodeInputProps {
    value: string;
    onChange: (value: string) => void;
    label: string;
    length?: number;
    invalid?: boolean;
    readOnly?: boolean;
    autoFocus?: boolean;
}

/**
 * Код из письма: отдельная клетка на каждую цифру. Поверх клеток лежит одно
 * настоящее поле с прозрачным текстом, поэтому работают вставка всего кода,
 * Backspace и подсказка кода над клавиатурой телефона.
 */
export const AdminCodeInput = ({
    value,
    onChange,
    label,
    length = 6,
    invalid = false,
    readOnly = false,
    autoFocus = false,
}: AdminCodeInputProps) => {
    const ref = useRef<HTMLInputElement>(null);
    const [focused, setFocused] = useState(false);
    const current = Math.min(value.length, length - 1);

    const toCode = (text: string) => text.replace(/\D/g, "").slice(0, length);

    // Цифры вводятся только подряд: курсор не ставим в середину кода
    const keepCaretAtEnd = () => {
        const input = ref.current;
        if (!input || input.selectionStart !== input.selectionEnd) return;
        if (input.selectionStart !== input.value.length) {
            input.setSelectionRange(input.value.length, input.value.length);
        }
    };

    return (
        <div
            className="relative grid gap-2"
            style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
        >
            <input
                ref={ref}
                autoFocus={autoFocus}
                aria-label={label}
                aria-invalid={invalid}
                inputMode="numeric"
                autoComplete="one-time-code"
                className="absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent [-webkit-text-fill-color:transparent] [&:-webkit-autofill]:[transition:background-color_99999s]"
                value={value}
                readOnly={readOnly}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onSelect={keepCaretAtEnd}
                onChange={(event) => onChange(toCode(event.target.value))}
                onPaste={(event) => {
                    event.preventDefault();
                    const code = toCode(event.clipboardData.getData("text"));
                    if (code && !readOnly) onChange(code);
                }}
            />
            {Array.from({ length }, (_, index) => {
                const active = focused && !readOnly && index === current;
                return (
                    <span
                        key={index}
                        aria-hidden
                        className={cn(
                            "grid h-14 place-items-center rounded-xl border border-line-soft bg-surface-2 text-2xl font-semibold text-ink tabular-nums transition-all duration-200 sm:h-[62px] sm:text-[26px]",
                            invalid && "border-danger",
                            active && "border-ink bg-card ring-4 ring-ink/8",
                            readOnly && "opacity-60",
                        )}
                    >
                        {value[index] ??
                            (active && (
                                <i className="h-6 w-0.5 animate-pulse rounded-full bg-accent motion-reduce:animate-none" />
                            ))}
                    </span>
                );
            })}
        </div>
    );
};
