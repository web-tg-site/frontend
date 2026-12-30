"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
    type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock,
    X,
} from "lucide-react";
import { cn } from "@/shared/utils";

/* ------------------------------------------------------------------ */
/* Даты в виде «ГГГГ-ММ-ДД», без часовых поясов                         */
/* ------------------------------------------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (y: number, m: number, d: number) =>
    `${y}-${pad(m + 1)}-${pad(d)}`;
const parseIso = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return { y, m: m - 1, d };
};

/** Сегодня по Москве */
const todayIso = () => {
    const now = new Date(Date.now() + 3 * 3600_000);
    return toIso(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
};
const shiftIso = (iso: string, days: number) => {
    const { y, m, d } = parseIso(iso);
    const date = new Date(Date.UTC(y, m, d + days));
    return toIso(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};

const MONTHS = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
];
const MONTHS_SHORT = [
    "янв.",
    "февр.",
    "мар.",
    "апр.",
    "мая",
    "июня",
    "июля",
    "авг.",
    "сент.",
    "окт.",
    "нояб.",
    "дек.",
];
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const WEEKDAYS_SHORT = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

/** «31 дек. 2026, чт» */
export const formatDayLabel = (iso: string, withYear = true) => {
    const { y, m, d } = parseIso(iso);
    const weekday = WEEKDAYS_SHORT[new Date(Date.UTC(y, m, d)).getUTCDay()];
    return `${d} ${MONTHS_SHORT[m]}${withYear ? ` ${y}` : ""}, ${weekday}`;
};

/* ------------------------------------------------------------------ */
/* Всплывающее окно поверх модалок                                      */
/* ------------------------------------------------------------------ */

const GAP = 8;

const Popover = ({
    anchorRef,
    open,
    onClose,
    width,
    children,
}: {
    anchorRef: RefObject<HTMLElement | null>;
    open: boolean;
    onClose: () => void;
    width: number;
    children: ReactNode;
}) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState<{
        x: number;
        y: number;
        above: boolean;
    } | null>(null);

    const place = useCallback(() => {
        const anchor = anchorRef.current?.getBoundingClientRect();
        if (!anchor) return;
        const height = panelRef.current?.offsetHeight ?? 360;
        const viewW = document.documentElement.clientWidth;
        const viewH = window.innerHeight;
        const below = viewH - anchor.bottom;
        const above = below < height + GAP && anchor.top > below;
        const x = Math.min(Math.max(anchor.left, GAP), viewW - width - GAP);
        const y = above ? anchor.top - GAP - height : anchor.bottom + GAP;
        setPos({ x, y: Math.max(GAP, y), above });
    }, [anchorRef, width]);

    useEffect(() => {
        if (!open) return;
        const onDown = (event: PointerEvent) => {
            const target = event.target as Node;
            if (
                panelRef.current?.contains(target) ||
                anchorRef.current?.contains(target)
            )
                return;
            onClose();
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.stopPropagation();
                onClose();
            }
        };
        document.addEventListener("pointerdown", onDown, true);
        document.addEventListener("keydown", onKey, true);
        window.addEventListener("scroll", place, true);
        window.addEventListener("resize", place);
        return () => {
            document.removeEventListener("pointerdown", onDown, true);
            document.removeEventListener("keydown", onKey, true);
            window.removeEventListener("scroll", place, true);
            window.removeEventListener("resize", place);
        };
    }, [open, onClose, place, anchorRef]);

    if (typeof document === "undefined") return null;
    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    ref={(node: HTMLDivElement | null) => {
                        panelRef.current = node;
                        if (node) requestAnimationFrame(place);
                    }}
                    initial={{
                        opacity: 0,
                        y: pos?.above ? 6 : -6,
                        scale: 0.98,
                    }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: pos?.above ? 6 : -6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    style={{
                        left: pos?.x ?? -9999,
                        top: pos?.y ?? -9999,
                        width,
                    }}
                    className="fixed z-[10001] rounded-[22px] border border-line-soft bg-card p-3 text-ink shadow-float"
                >
                    {children}
                </motion.div>
            )}
        </AnimatePresence>,
        document.body,
    );
};

/* ------------------------------------------------------------------ */
/* Кнопка-поле                                                          */
/* ------------------------------------------------------------------ */

type FieldSize = "md" | "sm" | "pill";

const fieldClass = (
    size: FieldSize,
    open: boolean,
    error?: boolean,
    disabled?: boolean,
) =>
    cn(
        "group relative flex w-full min-w-0 items-center gap-2.5 border text-left font-medium transition-all duration-200 outline-none",
        size === "md" &&
            "rounded-xl bg-surface-2 py-3 pr-3 pl-4 text-sm lg:py-3.5 lg:pl-5 lg:text-base",
        size === "sm" && "rounded-[12px] bg-card py-2 pr-2 pl-3 text-sm",
        size === "pill" && "h-10 rounded-full bg-card pr-2 pl-3.5 text-sm",
        open
            ? "border-ink bg-card ring-4 ring-ink/8"
            : "border-transparent hover:border-line",
        size === "pill" && !open && "border-line hover:border-ink/40",
        size === "md" && !open && "hover:bg-surface-3",
        error && !open && "border-danger/40 bg-danger-soft",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
    );

const ClearButton = ({
    onClear,
    label,
}: {
    onClear: () => void;
    label: string;
}) => (
    <span
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={(event) => {
            event.stopPropagation();
            onClear();
        }}
        onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                event.stopPropagation();
                onClear();
            }
        }}
        className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
    >
        <X size={14} strokeWidth={2.25} />
    </span>
);

const FieldError = ({ error }: { error?: string }) =>
    error ? (
        <span className="mt-1.5 text-xs font-medium text-danger">{error}</span>
    ) : null;

/* ------------------------------------------------------------------ */
/* Календарь                                                            */
/* ------------------------------------------------------------------ */

export interface AdminDatePickerProps {
    /** «ГГГГ-ММ-ДД» или пустая строка */
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    min?: string;
    max?: string;
    /** Можно стереть дату крестиком */
    clearable?: boolean;
    error?: string;
    disabled?: boolean;
    size?: FieldSize;
    className?: string;
    "aria-label"?: string;
}

export const AdminDatePicker = ({
    value,
    onChange,
    placeholder = "Выберите дату",
    min,
    max,
    clearable,
    error,
    disabled,
    size = "md",
    className,
    "aria-label": ariaLabel,
}: AdminDatePickerProps) => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const today = todayIso();
    const start = parseIso(value || (max && max < today ? max : today));
    const [view, setView] = useState({ y: start.y, m: start.m });

    const openPicker = () => {
        if (disabled) return;
        const s = parseIso(value || (max && max < today ? max : today));
        setView({ y: s.y, m: s.m });
        setOpen(true);
    };
    const close = useCallback(() => setOpen(false), []);

    const days = useMemo(() => {
        const first = new Date(Date.UTC(view.y, view.m, 1));
        const lead = (first.getUTCDay() + 6) % 7;
        return Array.from({ length: 42 }, (_, i) => {
            const date = new Date(Date.UTC(view.y, view.m, 1 - lead + i));
            return {
                iso: toIso(
                    date.getUTCFullYear(),
                    date.getUTCMonth(),
                    date.getUTCDate(),
                ),
                day: date.getUTCDate(),
                inMonth: date.getUTCMonth() === view.m,
                weekend: i % 7 >= 5,
            };
        });
    }, [view]);

    const allowed = (iso: string) =>
        (!min || iso >= min) && (!max || iso <= max);
    const shiftMonth = (delta: number) =>
        setView(({ y, m }) => {
            const n = y * 12 + m + delta;
            return { y: Math.floor(n / 12), m: n % 12 };
        });
    const pick = (iso: string) => {
        if (!allowed(iso)) return;
        onChange(iso);
        setOpen(false);
    };

    const quick = [
        { label: "Сегодня", iso: today },
        { label: "Завтра", iso: shiftIso(today, 1) },
        { label: "Вчера", iso: shiftIso(today, -1) },
    ].filter((item) => allowed(item.iso));

    return (
        <div className={cn("flex w-full min-w-0 flex-col", className)}>
            <button
                ref={anchorRef}
                type="button"
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => (open ? close() : openPicker())}
                className={fieldClass(size, open, !!error, disabled)}
            >
                <CalendarDays
                    size={size === "md" ? 18 : 16}
                    className={cn(
                        "shrink-0 transition-colors",
                        value ? "text-accent" : "text-subtle",
                    )}
                />
                <span
                    className={cn(
                        "min-w-0 flex-1 truncate",
                        value ? "text-ink" : "text-subtle",
                    )}
                >
                    {value ? formatDayLabel(value, size !== "sm") : placeholder}
                </span>
                {clearable && value && !disabled && (
                    <ClearButton
                        label="Стереть дату"
                        onClear={() => onChange("")}
                    />
                )}
            </button>
            <FieldError error={error} />

            <Popover
                anchorRef={anchorRef}
                open={open}
                onClose={close}
                width={308}
            >
                <div className="flex items-center justify-between px-1 pb-2">
                    <span className="text-[15px] font-semibold">
                        {MONTHS[view.m]}{" "}
                        <span className="text-muted">{view.y}</span>
                    </span>
                    <span className="flex gap-1">
                        <button
                            type="button"
                            aria-label="Предыдущий месяц"
                            onClick={() => shiftMonth(-1)}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-surface-2 text-ink transition-colors hover:bg-surface-3"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            type="button"
                            aria-label="Следующий месяц"
                            onClick={() => shiftMonth(1)}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-surface-2 text-ink transition-colors hover:bg-surface-3"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </span>
                </div>

                <div className="grid grid-cols-7 pb-1">
                    {WEEKDAYS.map((weekday, i) => (
                        <span
                            key={weekday}
                            className={cn(
                                "py-1 text-center text-[11px] font-semibold uppercase tracking-wide",
                                i >= 5 ? "text-accent/70" : "text-subtle",
                            )}
                        >
                            {weekday}
                        </span>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-y-0.5">
                    {days.map((cell) => {
                        const selected = cell.iso === value;
                        const isToday = cell.iso === today;
                        const ok = allowed(cell.iso);
                        return (
                            <button
                                key={cell.iso}
                                type="button"
                                disabled={!ok}
                                onClick={() => pick(cell.iso)}
                                aria-pressed={selected}
                                className={cn(
                                    "relative mx-auto grid h-9 w-9 place-items-center rounded-full text-sm font-medium transition-colors",
                                    selected
                                        ? "bg-ink text-on-ink"
                                        : ok
                                          ? "cursor-pointer hover:bg-surface-2"
                                          : "cursor-not-allowed",
                                    !selected &&
                                        (!ok
                                            ? "text-subtle/40 line-through decoration-subtle/30"
                                            : !cell.inMonth
                                              ? "text-subtle/60"
                                              : cell.weekend
                                                ? "text-accent"
                                                : "text-ink"),
                                    isToday &&
                                        !selected &&
                                        "ring-1 ring-inset ring-ink/25",
                                )}
                            >
                                {cell.day}
                                {isToday && (
                                    <span
                                        className={cn(
                                            "absolute bottom-1 h-1 w-1 rounded-full",
                                            selected
                                                ? "bg-on-ink"
                                                : "bg-accent",
                                        )}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="mt-2 flex items-center gap-1.5 border-t border-line-soft pt-3">
                    {quick.map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            onClick={() => pick(item.iso)}
                            className={cn(
                                "cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                                value === item.iso
                                    ? "bg-ink text-on-ink"
                                    : "bg-surface-2 text-ink hover:bg-surface-3",
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                    {clearable && value && (
                        <button
                            type="button"
                            onClick={() => {
                                onChange("");
                                close();
                            }}
                            className="ml-auto cursor-pointer rounded-full px-2 py-1.5 text-[13px] font-medium text-muted transition-colors hover:text-danger"
                        >
                            Стереть
                        </button>
                    )}
                </div>
            </Popover>
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* Время                                                                */
/* ------------------------------------------------------------------ */

const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5));

export interface AdminTimePickerProps {
    /** «ЧЧ:ММ» или пустая строка */
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    size?: FieldSize;
    className?: string;
    "aria-label"?: string;
}

export const AdminTimePicker = ({
    value,
    onChange,
    placeholder = "Время",
    disabled,
    size = "md",
    className,
    "aria-label": ariaLabel,
}: AdminTimePickerProps) => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    const [hour, minute] = value ? value.split(":") : ["", ""];

    return (
        <div className={cn("flex min-w-0 flex-col", className)}>
            <button
                ref={anchorRef}
                type="button"
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
                className={fieldClass(size, open, false, disabled)}
            >
                <Clock
                    size={size === "md" ? 18 : 16}
                    className={cn(
                        "shrink-0",
                        value ? "text-accent" : "text-subtle",
                    )}
                />
                <span
                    className={cn(
                        "min-w-0 flex-1 truncate tabular-nums",
                        value ? "text-ink" : "text-subtle",
                    )}
                >
                    {value || placeholder}
                </span>
                {value && !disabled && (
                    <ClearButton
                        label="Убрать время"
                        onClear={() => onChange("")}
                    />
                )}
            </button>

            <Popover
                anchorRef={anchorRef}
                open={open}
                onClose={close}
                width={280}
            >
                <p className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-subtle">
                    Час
                </p>
                <div className="grid grid-cols-6 gap-1">
                    {HOURS.map((h) => (
                        <button
                            key={h}
                            type="button"
                            onClick={() => onChange(`${h}:${minute || "00"}`)}
                            className={cn(
                                "h-8 cursor-pointer rounded-[10px] text-sm font-medium tabular-nums transition-colors",
                                h === hour
                                    ? "bg-ink text-on-ink"
                                    : "bg-surface-2 text-ink hover:bg-surface-3",
                            )}
                        >
                            {h}
                        </button>
                    ))}
                </div>
                <p className="px-1 pt-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-subtle">
                    Минуты
                </p>
                <div className="grid grid-cols-6 gap-1">
                    {MINUTES.map((m) => (
                        <button
                            key={m}
                            type="button"
                            onClick={() => {
                                onChange(`${hour || "12"}:${m}`);
                                close();
                            }}
                            className={cn(
                                "h-8 cursor-pointer rounded-[10px] text-sm font-medium tabular-nums transition-colors",
                                m === minute
                                    ? "bg-ink text-on-ink"
                                    : "bg-surface-2 text-ink hover:bg-surface-3",
                            )}
                        >
                            :{m}
                        </button>
                    ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line-soft pt-3">
                    <span className="text-xs text-muted">
                        По Москве, необязательно
                    </span>
                    <button
                        type="button"
                        onClick={() => {
                            if (value) onChange("");
                            close();
                        }}
                        className="cursor-pointer rounded-full bg-surface-2 px-3 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-3"
                    >
                        {value ? "Без времени" : "Готово"}
                    </button>
                </div>
            </Popover>
        </div>
    );
};
