"use client";

import { useState } from "react";
import { AdminField, AdminInput, AdminModal } from "@/shared/admin";
import { todayMskIso } from "@/shared/lib/report-period";
import { parseRubles } from "@/shared/utils";

/** Панель «сумма, дата, комментарий»: оплата клиента, возврат, выплата основателю. */
export const MoneyModal = ({
    title,
    hint,
    defaultAmount = "",
    confirmText,
    loading,
    error,
    onSubmit,
    onClose,
}: {
    title: string;
    hint?: string;
    defaultAmount?: string;
    confirmText: string;
    loading: boolean;
    error?: string | null;
    onSubmit: (value: { amount: number; paidAt: string; note: string }) => void;
    onClose: () => void;
}) => {
    const [amount, setAmount] = useState(defaultAmount);
    const [paidAt, setPaidAt] = useState(todayMskIso());
    const [note, setNote] = useState("");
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
                    onSubmit({ amount: kopecks, paidAt, note: note.trim() });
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
