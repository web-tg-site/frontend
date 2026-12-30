"use client";

import {
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type KeyboardEvent,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";
import { cn } from "@/shared/utils";
import type {
    AdminSelectOption,
    AdminSelectProps,
} from "../../types/admin-select.props";

const textOf = (option?: AdminSelectOption) =>
    option
        ? typeof option.label === "string"
            ? option.label
            : String(option.value)
        : "";

/** Совпадение с поиском по названию, второй строке и ключевым словам */
const matches = (option: AdminSelectOption, query: string) =>
    [textOf(option), option.description ?? "", option.keywords ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(query);

/**
 * RU: Выпадающий список админки. С isSearchable поиск идёт прямо в поле:
 * RU: начинаете печатать — список сужается, стрелки и Enter выбирают.
 * RU: Внизу экрана список открывается вверх.
 */
export const AdminSelect = ({
    value,
    onChange,
    options,
    placeholder = "Выбрать...",
    variant = "standard",
    error,
    className,
    disabled,
    isLoading,
    isSearchable = false,
}: AdminSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [dropUp, setDropUp] = useState(false);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const listId = useId();

    const selected = options.find(
        (option) => String(option.value) === String(value),
    );
    const isDisabled = disabled || isLoading;
    const hasValue = value !== null && value !== "";

    const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return needle
            ? options.filter((option) => matches(option, needle))
            : options;
    }, [options, query]);

    const close = () => {
        setIsOpen(false);
        setQuery("");
    };

    const open = () => {
        if (isDisabled || isOpen) return;
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
            const below = window.innerHeight - rect.bottom;
            setDropUp(below < 360 && rect.top > below);
        }
        const index = filtered.findIndex(
            (option) => String(option.value) === String(value),
        );
        setActive(Math.max(0, index));
        setIsOpen(true);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) {
                close();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Подсвеченный вариант всегда виден в списке
    useEffect(() => {
        if (!isOpen) return;
        listRef.current
            ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
            ?.scrollIntoView({ block: "nearest" });
    }, [active, isOpen]);

    const pick = (option: AdminSelectOption) => {
        onChange(option.value);
        close();
        inputRef.current?.blur();
    };

    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!isOpen) return open();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive((current) =>
                filtered.length
                    ? (current + step + filtered.length) % filtered.length
                    : 0,
            );
        } else if (event.key === "Enter") {
            event.preventDefault();
            if (!isOpen) return open();
            if (filtered[active]) pick(filtered[active]);
        } else if (event.key === "Escape") {
            close();
            inputRef.current?.blur();
        } else if (event.key === "Tab") {
            close();
        }
    };

    const isAlternative = variant === "alternative";
    const field = cn(
        "flex w-full items-center gap-2 border px-4 py-3 text-sm font-medium transition-all duration-200 lg:px-5 lg:py-3.5 lg:text-base",
        isAlternative
            ? "rounded-[16px] border-line-soft bg-card"
            : "rounded-xl border-transparent bg-surface-2",
        isOpen ? "border-ink bg-card" : !isDisabled && "hover:bg-surface-3",
        error && !isOpen && "border-danger/40 bg-danger-soft",
        isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
    );

    return (
        <div
            ref={containerRef}
            className={cn("relative flex w-full flex-col", className)}
        >
            <div
                className={field}
                onClick={() => {
                    if (isSearchable) {
                        inputRef.current?.focus();
                        open();
                    } else if (isOpen) close();
                    else open();
                }}
                onKeyDown={isSearchable ? undefined : onKeyDown}
                tabIndex={isSearchable || isDisabled ? undefined : 0}
                role={isSearchable ? undefined : "combobox"}
                aria-expanded={isOpen}
                aria-controls={listId}
            >
                {isSearchable && !isOpen && selected?.icon && (
                    <span className="shrink-0">{selected.icon}</span>
                )}
                {isSearchable && (isOpen || !selected?.icon) && (
                    <Search
                        size={16}
                        className={cn(
                            "shrink-0 transition-colors",
                            isOpen ? "text-ink" : "text-subtle",
                        )}
                    />
                )}
                {!isSearchable && selected?.icon && (
                    <span className="shrink-0">{selected.icon}</span>
                )}

                {isSearchable ? (
                    <input
                        ref={inputRef}
                        role="combobox"
                        aria-expanded={isOpen}
                        aria-autocomplete="list"
                        aria-controls={listId}
                        disabled={isDisabled}
                        value={isOpen ? query : textOf(selected)}
                        placeholder={
                            isLoading
                                ? "Загрузка..."
                                : isOpen && selected
                                  ? textOf(selected)
                                  : placeholder
                        }
                        onFocus={open}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setActive(0);
                            if (!isOpen) open();
                        }}
                        onKeyDown={onKeyDown}
                        className="min-w-0 flex-1 truncate bg-transparent text-ink outline-none placeholder:text-muted disabled:cursor-not-allowed"
                    />
                ) : (
                    <span
                        className={cn(
                            "min-w-0 flex-1 truncate",
                            selected ? "text-ink" : "text-muted",
                        )}
                    >
                        {isLoading
                            ? "Загрузка..."
                            : (selected?.label ?? placeholder)}
                    </span>
                )}

                <span className="flex shrink-0 items-center gap-1.5">
                    {hasValue && !isDisabled && (
                        <button
                            type="button"
                            aria-label="Очистить"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={(event) => {
                                event.stopPropagation();
                                onChange(null);
                                setQuery("");
                            }}
                            className="grid h-6 w-6 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                        >
                            <X size={15} />
                        </button>
                    )}
                    {isLoading ? (
                        <Loader2 size={16} className="animate-spin text-ink" />
                    ) : (
                        <ChevronDown
                            size={16}
                            className={cn(
                                "text-muted transition-transform duration-300",
                                isOpen && "rotate-180 text-ink",
                            )}
                        />
                    )}
                </span>
            </div>

            <AnimatePresence>
                {isOpen && !isDisabled && (
                    <motion.div
                        key="dropdown-list"
                        initial={{
                            opacity: 0,
                            y: dropUp ? 8 : -8,
                            scale: 0.98,
                        }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: dropUp ? 8 : -8, scale: 0.98 }}
                        transition={{ duration: 0.14 }}
                        className={cn(
                            "absolute left-0 z-50 w-full overflow-hidden rounded-[18px] border border-line-soft bg-card shadow-float",
                            dropUp
                                ? "bottom-full mb-2 origin-bottom"
                                : "top-full mt-2 origin-top",
                        )}
                    >
                        <div
                            ref={listRef}
                            id={listId}
                            role="listbox"
                            className="custom-scrollbar flex max-h-80 flex-col gap-0.5 overflow-y-auto p-1.5"
                        >
                            {filtered.map((option, index) => {
                                const isSelected =
                                    String(value) === String(option.value);
                                return (
                                    <div
                                        key={`${option.value}_${index}`}
                                        data-index={index}
                                        role="option"
                                        aria-selected={isSelected}
                                        onMouseDown={(event) =>
                                            event.preventDefault()
                                        }
                                        onMouseEnter={() => setActive(index)}
                                        onClick={() => pick(option)}
                                        className={cn(
                                            "flex cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors duration-150",
                                            index === active
                                                ? "bg-surface-2"
                                                : "bg-transparent",
                                        )}
                                    >
                                        {option.icon && (
                                            <span className="shrink-0">
                                                {option.icon}
                                            </span>
                                        )}
                                        <span className="min-w-0 flex-1">
                                            <span
                                                className={cn(
                                                    "block truncate text-sm lg:text-[15px]",
                                                    isSelected
                                                        ? "font-semibold text-accent"
                                                        : "font-medium text-ink",
                                                )}
                                            >
                                                {option.label}
                                            </span>
                                            {option.description && (
                                                <span className="block truncate text-xs text-muted">
                                                    {option.description}
                                                </span>
                                            )}
                                        </span>
                                        {isSelected && (
                                            <Check
                                                size={16}
                                                className="shrink-0 text-accent"
                                            />
                                        )}
                                    </div>
                                );
                            })}

                            {filtered.length === 0 && (
                                <div className="px-4 py-6 text-center text-sm text-muted">
                                    Ничего не нашли
                                    {query && (
                                        <>
                                            {" "}
                                            по «
                                            <b className="font-medium text-ink">
                                                {query}
                                            </b>
                                            »
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {error && (
                    <motion.div
                        key="error-message"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <p className="ml-1 px-4 pt-1.5 text-xs font-medium text-danger">
                            {error}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
