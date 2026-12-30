"use client";

import { useState } from "react";
import {
    AdminDatePicker,
    AdminField,
    AdminInput,
    AdminModal,
    AdminSegmentedControl,
} from "@/shared/admin";
import { todayMskIso } from "@/shared/lib/report-period";
import { parseRubles } from "@/shared/utils";
import { useUsdtRate } from "./api";
import { PAY_METHODS } from "./config";
import * as format from "./format";
import { convertInput, usdToRub } from "./usdt";
import type { PayMethod } from "./types";

/** Панель «сумма, дата, комментарий»: оплата клиента, возврат. */
export const MoneyModal = ({
    title,
    hint,
    defaultAmount = "",
    confirmText,
    loading,
    error,
    methods,
    defaultMethod = "ip",
    onSubmit,
    onClose,
}: {
    title: string;
    hint?: string;
    defaultAmount?: string;
    confirmText: string;
    loading: boolean;
    error?: string | null;
    /** Выбор, куда пришли деньги; не задано — без выбора */
    methods?: PayMethod[];
    defaultMethod?: PayMethod;
    onSubmit: (value: {
        amount: number;
        paidAt: string;
        note: string;
        method?: PayMethod;
    }) => void;
    onClose: () => void;
}) => {
    const [amount, setAmount] = useState(defaultAmount);
    const [paidAt, setPaidAt] = useState(todayMskIso());
    const [note, setNote] = useState("");
    const [method, setMethod] = useState<PayMethod>(defaultMethod);
    const [showErrors, setShowErrors] = useState(false);
    const usdt = useUsdtRate(Boolean(methods?.includes("usdt")));
    const isUsdt = method === "usdt";
    const rate = isUsdt ? (usdt.data?.rate ?? null) : null;
    // В USDT сумму вводят в долларах, записываем в рублях по текущему курсу
    const typed = parseRubles(amount);
    const kopecks =
        typed === null
            ? null
            : isUsdt
              ? rate
                  ? usdToRub(typed, rate)
                  : null
              : typed;
    const amountOk = kopecks !== null && kopecks > 0;
    const changeMethod = (next: PayMethod) => {
        const live = usdt.data?.rate;
        if (live && next === "usdt" && method !== "usdt")
            setAmount((v) => convertInput(v, live, "usd"));
        if (live && next !== "usdt" && method === "usdt")
            setAmount((v) => convertInput(v, live, "rub"));
        setMethod(next);
    };

    return (
        <AdminModal
            isOpen
            title={title}
            error={error}
            loading={loading}
            confirmText={confirmText}
            onClose={onClose}
            onConfirm={() => {
                setShowErrors(true);
                if (amountOk && paidAt) {
                    onSubmit({
                        amount: kopecks,
                        paidAt,
                        note:
                            isUsdt && rate && typed !== null
                                ? [
                                      note.trim(),
                                      `${format.usd(typed)} по курсу ${format.rate(rate)}`,
                                  ]
                                      .filter(Boolean)
                                      .join(" · ")
                                : note.trim(),
                        ...(methods && { method }),
                    });
                }
            }}
        >
            {hint && <p className="text-[13px] text-muted">{hint}</p>}
            <AdminField
                label={isUsdt ? "Сумма, $" : "Сумма, ₽"}
                hint={
                    isUsdt
                        ? rate
                            ? `1 USDT = ${format.rate(rate)} по текущему курсу${typed ? ` · в рублях ${format.rub(kopecks ?? 0)}` : ""}`
                            : usdt.isLoading
                              ? "Загружаем курс USDT…"
                              : "Курс USDT не загрузился, выберите другой способ"
                        : undefined
                }
            >
                <AdminInput
                    autoFocus
                    inputMode="decimal"
                    placeholder="150 000"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    error={
                        showErrors && !amountOk
                            ? "Укажите сумму больше нуля"
                            : undefined
                    }
                />
            </AdminField>
            {methods && methods.length > 1 && (
                <AdminField label="Куда пришли деньги" as="div">
                    <AdminSegmentedControl<PayMethod>
                        size="sm"
                        tone="muted"
                        aria-label="Куда пришли деньги"
                        value={method}
                        onChange={changeMethod}
                        options={methods.map((value) => ({
                            value,
                            label: PAY_METHODS[value],
                        }))}
                    />
                </AdminField>
            )}
            <AdminField label="Дата">
                <AdminDatePicker
                    value={paidAt}
                    onChange={setPaidAt}
                    max={todayMskIso()}
                    error={showErrors && !paidAt ? "Укажите дату" : undefined}
                />
            </AdminField>
            <AdminField label="Комментарий">
                <AdminInput
                    placeholder="Необязательно"
                    maxLength={500}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};
