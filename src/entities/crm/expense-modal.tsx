"use client";

import { useState } from "react";
import { Landmark, PiggyBank } from "lucide-react";
import {
    AdminDatePicker,
    AdminField,
    AdminInput,
    AdminModal,
    AdminSelect,
    AdminTextarea,
} from "@/shared/admin";
import { todayMskIso } from "@/shared/lib/report-period";
import {
    cn,
    getErrorMessage,
    parseRubles,
    toRublesInput,
} from "@/shared/utils";
import {
    crmApi,
    useCostItems,
    useCrmAction,
    useFunds,
    useManagers,
} from "./api";
import * as format from "./format";
import type { FinanceExpense } from "./types";

const COMMON_CATEGORIES = [
    "Реклама",
    "Сервисы",
    "Подрядчики",
    "Банк",
    "Прочее",
];

/** Получатель не из CRM: имя вписывают руками */
const OTHER_PAYEE = "other";

type Source = "account" | "fund";

const SOURCES: {
    value: Source;
    title: string;
    hint: string;
    icon: typeof Landmark;
}[] = [
    {
        value: "account",
        title: "Со счёта",
        hint: "Деньги компании",
        icon: Landmark,
    },
    {
        value: "fund",
        title: "Из фонда",
        hint: "Зарплатный, резерв",
        icon: PiggyBank,
    },
];

/** Крупные плашки «Со счёта» / «Из фонда» */
const SourcePicker = ({
    value,
    onChange,
}: {
    value: Source;
    onChange: (value: Source) => void;
}) => (
    <div className="grid grid-cols-2 gap-2" role="radiogroup">
        {SOURCES.map((item) => {
            const active = value === item.value;
            const Icon = item.icon;
            return (
                <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChange(item.value)}
                    className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-[16px] border px-4 py-3.5 text-left transition-colors",
                        active
                            ? "border-accent bg-accent-soft"
                            : "border-transparent bg-surface-2 hover:bg-surface-3",
                    )}
                >
                    <span
                        className={cn(
                            "grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors",
                            active
                                ? "bg-accent text-white"
                                : "bg-card text-muted",
                        )}
                    >
                        <Icon size={18} />
                    </span>
                    <span className="min-w-0">
                        <b
                            className={cn(
                                "block text-[15px] font-semibold",
                                active ? "text-accent" : "text-ink",
                            )}
                        >
                            {item.title}
                        </b>
                        <small className="block truncate text-xs text-muted">
                            {item.hint}
                        </small>
                    </span>
                </button>
            );
        })}
    </div>
);

/**
 * Поля и отправка расхода. Общий расход может идти со счёта или из фонда
 * и иметь получателя: сотрудника из CRM или человека, которого там нет.
 */
export const useExpenseForm = ({
    expense,
    dealId = expense?.dealId ?? null,
    categories = [],
    fixedFundId,
    onDone,
}: {
    expense?: FinanceExpense;
    dealId?: number | null;
    /** Категории, которыми уже пользовались. */
    categories?: string[];
    /** Расход из карточки фонда: фонд уже выбран, выбор скрыт */
    fixedFundId?: number;
    onDone: () => void;
}) => {
    const [title, setTitle] = useState(expense?.title ?? "");
    const [category, setCategory] = useState(expense?.category ?? "");
    const [amount, setAmount] = useState(toRublesInput(expense?.amount));
    const [spentAt, setSpentAt] = useState(expense?.day ?? todayMskIso());
    const [note, setNote] = useState(expense?.note ?? "");
    const [source, setSource] = useState<Source>(
        expense?.fundId || fixedFundId ? "fund" : "account",
    );
    const [fundId, setFundId] = useState<number | null>(
        fixedFundId ?? expense?.fundId ?? null,
    );
    const [payeeId, setPayeeId] = useState<number | null>(
        expense?.payeeId ?? null,
    );
    const [payeeName, setPayeeName] = useState(
        expense && !expense.payeeId ? (expense.payeeName ?? "") : "",
    );
    const [typingPayee, setTypingPayee] = useState(Boolean(payeeName));
    const [showErrors, setShowErrors] = useState(false);

    const general = dealId === null;
    const funds = useFunds();
    const people = useManagers(general);
    // Статьи отчёта: расход с такой категорией попадёт в свою строку
    const items = (useCostItems(general).data?.items ?? [])
        .filter((item) => item.group !== "debt")
        .map((item) => item.name);
    const salary = items.find((name) => /зарплат/i.test(name)) ?? "Зарплаты";
    const openFunds = (funds.data?.funds ?? []).filter(
        (fund) => !fund.archived || fund.id === fundId,
    );
    const fund = openFunds.find((item) => item.id === fundId);
    // Свой прежний расход из этого фонда уже вычтен из остатка
    const available =
        (fund?.balance ?? 0) +
        (expense && expense.fundId === fundId ? expense.amount : 0);

    const save = useCrmAction(crmApi.saveExpense, {
        success: expense ? "Расход изменён" : "Расход записан",
        silentError: true,
        onDone,
    });

    const kopecks = parseRubles(amount);
    const amountOk = kopecks !== null && kopecks > 0;
    const fundOk = source === "account" || fundId !== null;
    const error = (ok: unknown, text: string) =>
        showErrors && !ok ? text : undefined;

    const pickPayee = (value: string | number | null) => {
        const other = value === OTHER_PAYEE;
        setTypingPayee(other);
        setPayeeId(value === null || other ? null : Number(value));
        if (!other) setPayeeName("");
        // Выплата человеку — чаще всего зарплата
        if (value !== null && !title.trim()) setTitle("Зарплата");
        if (value !== null && !category.trim()) setCategory(salary);
    };

    const submit = () => {
        setShowErrors(true);
        if (!title.trim() || !amountOk || !spentAt || !fundOk) return;
        save.mutate({
            id: expense?.id,
            title: title.trim(),
            category: category.trim(),
            amount: kopecks,
            spentAt,
            dealId,
            note: note.trim(),
            fundId: general && source === "fund" ? fundId : null,
            payeeId: general ? payeeId : null,
            payeeName: general && typingPayee ? payeeName.trim() : "",
        });
    };

    const body = (
        <>
            {general && !fixedFundId && (
                <AdminField label="Откуда платим" as="div">
                    <SourcePicker value={source} onChange={setSource} />
                </AdminField>
            )}
            {general && source === "fund" && !fixedFundId && (
                <AdminField
                    label="Фонд"
                    as="div"
                    hint={
                        fund
                            ? `В фонде ${format.rub(available)}`
                            : !funds.isLoading && !openFunds.length
                              ? "Фондов пока нет: их создают в настройках, вкладка «Фонды»"
                              : undefined
                    }
                >
                    <AdminSelect
                        placeholder="Выберите фонд"
                        isLoading={funds.isLoading}
                        value={fundId}
                        options={openFunds.map((item) => ({
                            value: item.id,
                            label: item.name,
                            description: `Остаток ${format.rub(item.balance)}`,
                            keywords: item.name.toLowerCase(),
                        }))}
                        onChange={(value) =>
                            setFundId(value === null ? null : Number(value))
                        }
                        error={error(fundOk, "Выберите фонд")}
                    />
                </AdminField>
            )}
            {general && (
                <AdminField label="Кому, необязательно" as="div">
                    <AdminSelect
                        placeholder="Сотрудник или другой человек"
                        isLoading={people.isLoading}
                        value={typingPayee ? OTHER_PAYEE : payeeId}
                        options={[
                            {
                                value: OTHER_PAYEE,
                                label: "Нет в CRM, впишу имя",
                            },
                            ...(people.data ?? []).map((person) => ({
                                value: person.id,
                                label: person.name,
                                keywords: person.name.toLowerCase(),
                            })),
                        ]}
                        onChange={pickPayee}
                    />
                    {typingPayee && (
                        <AdminInput
                            autoFocus
                            placeholder="Имя, например Вася, дизайнер"
                            maxLength={200}
                            value={payeeName}
                            onChange={(event) =>
                                setPayeeName(event.target.value)
                            }
                        />
                    )}
                </AdminField>
            )}
            <AdminField label="Название">
                <AdminInput
                    autoFocus={!general}
                    placeholder="Например, дизайн креативов"
                    maxLength={200}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    error={error(title.trim(), "Укажите название")}
                />
            </AdminField>
            <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="Сумма, ₽">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="35 000"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        error={
                            error(amountOk, "Сумма больше нуля") ??
                            (fund && kopecks !== null && kopecks > available
                                ? `В фонде только ${format.rub(available)}`
                                : undefined)
                        }
                    />
                </AdminField>
                <AdminField label="Дата">
                    <AdminDatePicker
                        value={spentAt}
                        onChange={setSpentAt}
                        max={todayMskIso()}
                        error={error(spentAt, "Укажите дату")}
                    />
                </AdminField>
            </div>
            <AdminField
                label={general ? "Статья" : "Категория, необязательно"}
                hint={
                    general
                        ? "По статье расход попадает в свою строку отчёта. Пусто — возьмём статью фонда или «Прочее»"
                        : undefined
                }
            >
                <AdminInput
                    placeholder="Выберите или впишите свою"
                    maxLength={100}
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                />
            </AdminField>
            <div className="-mt-2 flex flex-wrap gap-1.5">
                {[
                    ...new Set([...items, ...COMMON_CATEGORIES, ...categories]),
                ].map((item) => (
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
                ))}
            </div>
            <AdminField label="Комментарий, необязательно">
                <AdminTextarea
                    rows={2}
                    maxLength={500}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                />
            </AdminField>
        </>
    );

    return {
        body,
        submit,
        pending: save.isPending,
        error: getErrorMessage(save.error),
    };
};

/** Расход компании или, если передан dealId, прямой расход РК. */
export const ExpenseModal = ({
    expense,
    dealId = expense?.dealId ?? null,
    categories = [],
    onClose,
}: {
    expense?: FinanceExpense;
    dealId?: number | null;
    categories?: string[];
    onClose: () => void;
}) => {
    const form = useExpenseForm({
        expense,
        dealId,
        categories,
        onDone: onClose,
    });

    return (
        <AdminModal
            isOpen
            title={
                expense
                    ? "Изменить расход"
                    : dealId
                      ? "Расход по РК"
                      : "Новый расход"
            }
            error={form.error}
            loading={form.pending}
            onConfirm={form.submit}
            onClose={onClose}
        >
            {form.body}
        </AdminModal>
    );
};
