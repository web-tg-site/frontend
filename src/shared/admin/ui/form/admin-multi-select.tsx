"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    Check,
    ChevronDown,
    Loader2,
    Search as SearchIcon,
} from "lucide-react";
import { cn } from "@/shared/utils";
import { AdminMultiSelectProps } from "../../types/admin-multi-select.props";

/**
 * RU: Выпадающий список админки с множественным выбором. Значения хранятся
 * RU: строками, порядок соответствует порядку выбора.
 * EN: Admin dropdown with multiple selection. Values are stored as strings in
 * EN: the order they were picked.
 */
export const AdminMultiSelect = ({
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
}: AdminMultiSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const isDisabled = disabled || isLoading;

    const close = () => {
        setIsOpen(false);
        setSearchQuery("");
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                close();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!isOpen || !isSearchable) return;
        const id = setTimeout(() => searchInputRef.current?.focus(), 50);

        return () => clearTimeout(id);
    }, [isOpen, isSearchable]);

    const selectedLabels = useMemo(
        () =>
            value
                .map(
                    (item) =>
                        options.find((option) => String(option.value) === item)
                            ?.label,
                )
                .filter(Boolean),
        [options, value],
    );

    const filteredOptions = useMemo(() => {
        if (!searchQuery) return options;
        const lowerQuery = searchQuery.toLowerCase();

        return options.filter((option) => {
            if (option.keywords?.includes(lowerQuery)) return true;
            if (String(option.value).toLowerCase().includes(lowerQuery))
                return true;
            if (typeof option.label === "string") {
                return option.label.toLowerCase().includes(lowerQuery);
            }

            return false;
        });
    }, [options, searchQuery]);

    const toggleValue = (option: string) => {
        onChange(
            value.includes(option)
                ? value.filter((item) => item !== option)
                : [...value, option],
        );
    };

    const isAlternative = variant === "alternative";
    const bgColor = isAlternative
        ? "bg-card border-line-soft"
        : "bg-surface-2 border-transparent";
    const radius = isAlternative ? "rounded-[16px]" : "rounded-xl";
    const triggerRadius = cn(radius, isOpen && "border-ink bg-card");

    return (
        <div
            ref={containerRef}
            className={cn("w-full flex flex-col relative", className)}
        >
            <div
                onClick={() => {
                    if (isDisabled) return;
                    if (isOpen) close();
                    else setIsOpen(true);
                }}
                className={cn(
                    "w-full flex items-center justify-between outline-none transition-all duration-200 select-none",
                    "text-sm lg:text-base font-medium",
                    "px-4 py-3 lg:px-5 lg:py-3.5",
                    "border",
                    bgColor,
                    !isOpen &&
                        !isDisabled &&
                        (isAlternative
                            ? "hover:bg-surface-3"
                            : "hover:bg-surface-3"),
                    triggerRadius,
                    error && "border-danger/40 bg-danger-soft",
                    isDisabled
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer",
                )}
            >
                <span
                    className={cn(
                        selectedLabels.length === 0 ? "text-muted" : "text-ink",
                        "truncate pr-2",
                    )}
                >
                    {isLoading
                        ? "Загрузка..."
                        : selectedLabels.length === 0
                          ? placeholder
                          : selectedLabels.join(", ")}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                    {isLoading ? (
                        <Loader2 size={16} className="text-ink animate-spin" />
                    ) : (
                        <ChevronDown
                            size={16}
                            className={cn(
                                "text-muted transition-transform duration-300",
                                isOpen && "rotate-180 text-ink",
                            )}
                        />
                    )}
                </div>
            </div>

            <AnimatePresence>
                {isOpen && !isDisabled && (
                    <motion.div
                        key="dropdown-list"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.15 }}
                        className={cn(
                            "absolute left-0 top-full w-full z-50 overflow-hidden",
                            "mt-1.5 rounded-2xl border border-line-soft bg-card shadow-float",
                        )}
                    >
                        {isSearchable && (
                            <div className="px-3 py-2 border-b border-line sticky top-0 bg-inherit z-10">
                                <div className="relative">
                                    <SearchIcon
                                        size={14}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                                    />
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        placeholder="Поиск..."
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        onClick={(e) => e.stopPropagation()}
                                        className="w-full bg-surface-2 rounded-lg py-1.5 pl-9 pr-3 text-sm text-ink placeholder-subtle outline-none focus:bg-surface-2 transition-colors"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="max-h-90 overflow-y-auto custom-scrollbar flex flex-col">
                            {filteredOptions.map((option, index) => {
                                const optionValue = String(option.value);
                                const isSelected = value.includes(optionValue);

                                return (
                                    <div
                                        key={`${optionValue}_${index}`}
                                        onClick={() => toggleValue(optionValue)}
                                        className={cn(
                                            "flex items-center justify-between gap-2 px-4 py-3 cursor-pointer text-sm lg:text-base transition-colors duration-200 border-b border-line last:border-0",
                                            "text-muted hover:bg-surface-2 hover:text-ink",
                                            isSelected &&
                                                "bg-accent-soft text-accent font-medium",
                                        )}
                                    >
                                        <span className="truncate">
                                            {option.label}
                                        </span>

                                        {isSelected && <Check size={16} />}
                                    </div>
                                );
                            })}

                            {filteredOptions.length === 0 && (
                                <div className="px-4 py-6 text-muted text-sm text-center">
                                    Ничего не найдено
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
                        <p className="pt-1.5 text-xs text-danger font-medium ml-1 px-4">
                            {error}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
