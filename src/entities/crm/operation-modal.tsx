"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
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
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { crmApi, useClient, useCrmAction, useUsdtRate } from "./api";
import { convertInput, usdToRub } from "./usdt";
import { ClientPicker } from "./client-picker";
import { payMethodsFor } from "./config";
import { useExpenseForm } from "./expense-modal";
import * as format from "./format";
import { PayMethodPicker } from "./pay-method-picker";
import type { PayMethod } from "./types";

type Kind = "income" | "expense";

/** Поступление или расход: две большие кнопки над полями */
const KindSwitch = ({
    value,
    onChange,
}: {
    value: Kind;
    onChange: (value: Kind) => void;
}) => (
    <div className="grid grid-cols-2 gap-2" role="radiogroup">
        {(
            [
                ["income", "Поступление", ArrowDownLeft, "Деньги от клиента"],
                ["expense", "Расход", ArrowUpRight, "Деньги от нас"],
            ] as const
        ).map(([kind, label, Icon, hint]) => {
            const active = value === kind;
            return (
                <button
                    key={kind}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChange(kind)}
                    className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-[16px] border-2 px-4 py-3 text-left transition duration-200 active:scale-[0.98]",
                        active
                            ? "border-ink bg-ink text-on-ink"
                            : "border-transparent bg-surface-2 text-ink hover:border-line",
                    )}
                >
                    <span
                        className={cn(
                            "grid h-9 w-9 shrink-0 place-items-center rounded-full",
                            active
                                ? kind === "income"
                                    ? "bg-positive text-white"
                                    : "bg-danger text-white"
                                : "bg-card text-muted",
                        )}
                    >
                        <Icon size={17} />
                    </span>
                    <span>
                        <b className="block text-[15px] font-semibold">
                            {label}
                        </b>
                        <small
                            className={cn(
                                "block text-xs",
                                active ? "text-on-ink/70" : "text-muted",
                            )}
                        >
                            {hint}
                        </small>
                    </span>
                </button>
            );
        })}
    </div>
);

const useIncomeForm = (onDone: () => void) => {
    const { data: profile } = useAdminProfile();
    const methods = payMethodsFor(profile?.access, profile?.type === "founder");
    const [clientId, setClientId] = useState<number | null>(null);
    const [dealId, setDealId] = useState<number | null>(null);
    const [amount, setAmount] = useState("");
    const [paidAt, setPaidAt] = useState(todayMskIso());
    const [method, setMethod] = useState<PayMethod>("ip");
    const [note, setNote] = useState("");
    const [showErrors, setShowErrors] = useState(false);
    const client = useClient(clientId ?? 0, clientId !== null);

    const campaigns = (client.data?.campaigns ?? []).filter(
        (deal) => !deal.cancelled,
    );
    const deal = campaigns.find((item) => item.id === dealId);

    const save = useCrmAction(crmApi.addPayment, {
        success: "Поступление записано",
        silentError: true,
        onDone,
    });

    const usdt = useUsdtRate(methods.includes("usdt"));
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
    const error = (ok: unknown, text: string) =>
        showErrors && !ok ? text : undefined;

    const pickDeal = (id: number | null) => {
        setDealId(id);
        const picked = campaigns.find((item) => item.id === id);
        // Сумма по умолчанию — долг клиента по РК
        if (picked && !amount && picked.clientDebt > 0) {
            setAmount(
                isUsdt && rate
                    ? toRublesInput(Math.round(picked.clientDebt / rate))
                    : toRublesInput(picked.clientDebt),
            );
        }
    };

    const submit = () => {
        setShowErrors(true);
        if (!clientId || !dealId || !amountOk || !paidAt) return;
        save.mutate({
            dealId,
            amount: kopecks,
            paidAt,
            method,
            note:
                (isUsdt && rate && typed !== null
                    ? [
                          note.trim(),
                          `${format.usd(typed)} по курсу ${format.rate(rate)}`,
                      ]
                          .filter(Boolean)
                          .join(" · ")
                    : note.trim()) || undefined,
        });
    };

    const body = (
        <>
            <AdminField label="Клиент" as="div">
                <ClientPicker
                    value={{ clientId, name: "" }}
                    onChange={({ clientId: next }) => {
                        setClientId(next);
                        setDealId(null);
                    }}
                    error={error(clientId, "Выберите клиента")}
                />
            </AdminField>
            <AdminField
                label="РК"
                as="div"
                hint={
                    deal
                        ? deal.clientDebt > 0
                            ? `Клиент должен по РК ${format.rub(deal.clientDebt)}`
                            : "По этой РК клиент ничего не должен"
                        : clientId && !client.isLoading && !campaigns.length
                          ? "У клиента нет открытых РК: сначала создайте РК"
                          : undefined
                }
            >
                <AdminSelect
                    placeholder={
                        clientId ? "Выберите РК" : "Сначала выберите клиента"
                    }
                    disabled={!clientId}
                    isLoading={clientId !== null && client.isLoading}
                    isSearchable
                    value={dealId}
                    options={campaigns.map((item) => ({
                        value: item.id,
                        label: item.name,
                        description: [
                            `№${item.id}`,
                            ...(item.total ? [format.rub(item.total)] : []),
                            item.clientDebt > 0
                                ? `должен ${format.rub(item.clientDebt)}`
                                : item.total
                                  ? "оплачена"
                                  : "сумма не указана",
                        ].join(" · "),
                        keywords: `${item.id} ${item.client} ${item.placements
                            .map((placement) => placement.channelName)
                            .join(" ")}`.toLowerCase(),
                    }))}
                    onChange={(value) =>
                        pickDeal(value === null ? null : Number(value))
                    }
                    error={error(dealId, "Выберите РК")}
                />
            </AdminField>
            <div className="grid gap-4 sm:grid-cols-2">
                <AdminField
                    label={isUsdt ? "Сумма, $" : "Сумма, ₽"}
                    hint={
                        isUsdt
                            ? rate
                                ? `1 USDT = ${format.rate(rate)}${typed ? ` · ${format.rub(kopecks ?? 0)}` : ""}`
                                : usdt.isLoading
                                  ? "Загружаем курс USDT…"
                                  : "Курс USDT не загрузился"
                            : undefined
                    }
                >
                    <AdminInput
                        inputMode="decimal"
                        placeholder="300 000"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        error={error(amountOk, "Сумма больше нуля")}
                    />
                </AdminField>
                <AdminField label="Дата поступления">
                    <AdminDatePicker
                        value={paidAt}
                        onChange={setPaidAt}
                        max={todayMskIso()}
                        error={error(paidAt, "Укажите дату")}
                    />
                </AdminField>
            </div>
            {methods.length > 1 && (
                <AdminField label="Способ оплаты" as="div">
                    <PayMethodPicker
                        compact
                        value={method}
                        methods={methods}
                        onChange={changeMethod}
                    />
                </AdminField>
            )}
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

/** Кнопка «Операция» в финансах: поступление от клиента по РК или расход */
export const OperationModal = ({
    categories,
    onClose,
}: {
    categories?: string[];
    onClose: () => void;
}) => {
    const [kind, setKind] = useState<Kind>("income");
    const income = useIncomeForm(onClose);
    const expense = useExpenseForm({ categories, onDone: onClose });
    const form = kind === "income" ? income : expense;

    return (
        <AdminModal
            isOpen
            title="Новая операция"
            error={form.error}
            loading={form.pending}
            confirmText={
                kind === "income" ? "Записать поступление" : "Записать расход"
            }
            onConfirm={form.submit}
            onClose={onClose}
        >
            <KindSwitch value={kind} onChange={setKind} />
            {/* Меняется только содержимое окна, само окно остаётся */}
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={kind}
                    initial={{ opacity: 0, x: kind === "income" ? -16 : 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: kind === "income" ? 16 : -16 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="flex flex-col gap-3"
                >
                    {form.body}
                </motion.div>
            </AnimatePresence>
        </AdminModal>
    );
};
