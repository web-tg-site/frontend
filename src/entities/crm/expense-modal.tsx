"use client";

import { useState, type ReactNode } from "react";
import {
    AdminField,
    AdminInput,
    AdminModal,
    AdminTextarea,
} from "@/shared/admin";
import { todayMskIso } from "@/shared/lib/report-period";
import {
    cn,
    getErrorMessage,
    parseRubles,
    toRublesInput,
} from "@/shared/utils";
import { crmApi, useCrmAction } from "./api";
import type { FinanceExpense } from "./types";

const COMMON_CATEGORIES = [
    "Реклама",
    "Сервисы",
    "Зарплаты",
    "Подрядчики",
    "Банк",
    "Прочее",
];

/** Расход компании или, если передан dealId, прямой расход сделки. */
export const ExpenseModal = ({
    expense,
    dealId = expense?.dealId ?? null,
    categories = [],
    switcher,
    onClose,
}: {
    /** Переключатель «Поступление / Расход» над полями */
    switcher?: ReactNode;
    expense?: FinanceExpense;
    dealId?: number | null;
    /** Категории, которыми уже пользовались. */
    categories?: string[];
    onClose: () => void;
}) => {
    const [title, setTitle] = useState(expense?.title ?? "");
    const [category, setCategory] = useState(expense?.category ?? "");
    const [amount, setAmount] = useState(toRublesInput(expense?.amount));
    const [spentAt, setSpentAt] = useState(expense?.day ?? todayMskIso());
    const [note, setNote] = useState(expense?.note ?? "");
    const [showErrors, setShowErrors] = useState(false);

    const save = useCrmAction(crmApi.saveExpense, {
        success: expense ? "Расход изменён" : "Расход добавлен",
        silentError: true,
        onDone: onClose,
    });

    const kopecks = parseRubles(amount);
    const amountOk = kopecks !== null && kopecks > 0;
    const error = (ok: unknown, text: string) =>
        showErrors && !ok ? text : undefined;

    const submit = () => {
        setShowErrors(true);
        if (!title.trim() || !amountOk || !spentAt) return;
        save.mutate({
            id: expense?.id,
            title: title.trim(),
            category: category.trim(),
            amount: kopecks,
            spentAt,
            dealId,
            note: note.trim(),
        });
    };

    return (
        <AdminModal
            isOpen
            title={
                expense
                    ? "Изменить расход"
                    : dealId
                      ? "Расход по РК"
                      : switcher
                        ? "Новая операция"
                        : "Новый расход"
            }
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            confirmText={switcher ? "Записать расход" : undefined}
            onConfirm={submit}
            onClose={onClose}
        >
            {switcher}
            <AdminField label="Название">
                <AdminInput
                    autoFocus
                    placeholder="Например, дизайн креативов"
                    maxLength={200}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    error={error(title.trim(), "Укажите название")}
                />
            </AdminField>
            <AdminField label="Сумма, ₽">
                <AdminInput
                    inputMode="decimal"
                    placeholder="35 000"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    error={error(amountOk, "Укажите сумму больше нуля")}
                />
            </AdminField>
            <AdminField label="Дата">
                <AdminInput
                    type="date"
                    max={todayMskIso()}
                    value={spentAt}
                    onChange={(event) => setSpentAt(event.target.value)}
                    error={error(spentAt, "Укажите дату")}
                />
            </AdminField>
            <AdminField label="Категория, необязательно">
                <AdminInput
                    placeholder="Выберите или впишите свою"
                    maxLength={100}
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                />
            </AdminField>
            <div className="flex flex-wrap gap-1.5">
                {[...new Set([...COMMON_CATEGORIES, ...categories])].map(
                    (item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setCategory(item)}
                            className={cn(
                                "h-8 cursor-pointer rounded-full px-3 text-xs font-medium transition",
                                category === item
                                    ? "bg-ink text-on-ink"
                                    : "bg-surface-2 text-muted hover:text-ink",
                            )}
                        >
                            {item}
                        </button>
                    ),
                )}
            </div>
            <AdminField label="Комментарий, необязательно">
                <AdminTextarea
                    rows={3}
                    maxLength={500}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};
