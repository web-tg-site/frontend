"use client";

import { useState } from "react";
import {
    AdminField,
    AdminInput,
    AdminModal,
    AdminSegmentedControl,
} from "@/shared/admin";
import { todayMskIso } from "@/shared/lib/report-period";
import { parseRubles } from "@/shared/utils";
import { PAY_METHODS } from "./config";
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
    const kopecks = parseRubles(amount);
    const amountOk = kopecks !== null && kopecks > 0;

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
                        note: note.trim(),
                        ...(methods && { method }),
                    });
                }
            }}
        >
            {hint && <p className="text-[13px] text-muted">{hint}</p>}
            <AdminField label="Сумма, ₽">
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
                        onChange={setMethod}
                        options={methods.map((value) => ({
                            value,
                            label: PAY_METHODS[value],
                        }))}
                    />
                </AdminField>
            )}
            <AdminField label="Дата">
                <AdminInput
                    type="date"
                    max={todayMskIso()}
                    value={paidAt}
                    onChange={(event) => setPaidAt(event.target.value)}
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
