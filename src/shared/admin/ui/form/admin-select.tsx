"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Loader2, X, Search as SearchIcon } from "lucide-react";
import { cn } from "@/shared/utils";
import { AdminSelectProps } from "../../types/admin-select.props";

/**
 * RU: Выпадающий список админки. Варианты: standard, alternative.
 * RU: Опционально: поиск (isSearchable), загрузка (isLoading), очистка значения.
 * EN: Admin dropdown select. Variants: standard, alternative.
 * EN: Optional features: search (isSearchable), loading state, and clear action.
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
    // Внизу экрана список открывается вверх, иначе его не видно
    const [dropUp, setDropUp] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Находим выбранный лейбл (сравниваем как строки, чтобы избежать проблем '1' != 1)
    const selectedOption = options.find(
        (opt) => String(opt.value) === String(value),
    );
    const selectedLabel = selectedOption?.label;

    const close = () => {
        setIsOpen(false);
        setSearchQuery("");
    };

    // Закрытие при клике вне компонента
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

    // Фокус на поиск при открытии
    useEffect(() => {
        if (!isOpen || !isSearchable) return;
        const id = setTimeout(() => searchInputRef.current?.focus(), 50);
        return () => clearTimeout(id);
    }, [isOpen, isSearchable]);

    const handleSelect = (val: string | number) => {
        onChange(val);
        close();
    };

    const toggleOpen = () => {
        if (isDisabled) return;
        if (isOpen) {
            close();
            return;
        }
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
            const below = window.innerHeight - rect.bottom;
            setDropUp(below < 420 && rect.top > below);
        }
        setIsOpen(true);
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange(null);
    };

    // Логика фильтрации
    const filteredOptions = useMemo(() => {
        if (!searchQuery) return options;
        const lowerQuery = searchQuery.toLowerCase();

        return options.filter((option) => {
            // 1. Поиск по скрытым ключевым словам (если есть)
            if (option.keywords && option.keywords.includes(lowerQuery))
                return true;

            // 2. Поиск по значению (value)
            if (String(option.value).toLowerCase().includes(lowerQuery))
                return true;

            // 3. Поиск по Label (ТОЛЬКО ЕСЛИ ЭТО СТРОКА)
            if (typeof option.label === "string") {
                return option.label.toLowerCase().includes(lowerQuery);
            }

            return false;
        });
    }, [options, searchQuery]);

    const isAlternative = variant === "alternative";
    const bgColor = isAlternative
        ? "bg-card border-line-soft"
        : "bg-surface-2 border-transparent";
    const radius = isAlternative ? "rounded-[16px]" : "rounded-xl";
    const triggerRadius = cn(radius, isOpen && "border-ink bg-card");
    const isDisabled = disabled || isLoading;

    return (
        <div
            ref={containerRef}
            className={cn("w-full flex flex-col relative", className)}
        >
            {/* --- ТРИГГЕР (Кнопка открытия) --- */}
            <div
                onClick={toggleOpen}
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
                        !selectedLabel ? "text-muted" : "text-ink",
                        "truncate pr-2",
                    )}
                >
                    {isLoading ? "Загрузка..." : selectedLabel || placeholder}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                    {/* Показываем крестик очистки, если есть значение */}
                    {value !== null &&
                        value !== "" &&
                        !isLoading &&
                        !disabled && (
                            <div
                                onClick={handleClear}
                                className="p-0.5 rounded-full hover:bg-surface-2 text-muted hover:text-ink transition-colors cursor-pointer"
                            >
                                <X size={16} />
                            </div>
                        )}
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

            {/* --- ВЫПАДАЮЩИЙ СПИСОК --- */}
            <AnimatePresence>
                {isOpen && !isDisabled && (
                    <motion.div
                        key="dropdown-list" // ✅ Уникальный ключ для анимации
                        initial={{ opacity: 0, y: dropUp ? 10 : -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: dropUp ? 10 : -10 }}
                        transition={{ duration: 0.15 }}
                        className={cn(
                            "absolute left-0 w-full z-50 overflow-hidden",
                            dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5",
                            "rounded-2xl border border-line-soft bg-card shadow-float",
                        )}
                    >
                        {/* Поле поиска (если включено) */}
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
                            {filteredOptions.map((option, index) => (
                                <div
                                    // ✅ ИСПРАВЛЕНИЕ: Используем комбинацию value и index для уникальности
                                    key={`${option.value}_${index}`}
                                    onClick={() => handleSelect(option.value)}
                                    className={cn(
                                        "px-4 py-3 cursor-pointer text-sm lg:text-base transition-colors duration-200 border-b border-line last:border-0",
                                        "text-muted",
                                        "hover:bg-surface-2 hover:text-ink",
                                        // Приведение к строке для корректного сравнения
                                        String(value) ===
                                            String(option.value) &&
                                            "bg-accent-soft text-accent font-medium",
                                    )}
                                >
                                    {option.label}
                                </div>
                            ))}

                            {filteredOptions.length === 0 && (
                                <div className="px-4 py-6 text-muted text-sm text-center">
                                    Ничего не найдено
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* --- СООБЩЕНИЕ ОБ ОШИБКЕ --- */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        key="error-message" // ✅ Уникальный ключ для анимации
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
