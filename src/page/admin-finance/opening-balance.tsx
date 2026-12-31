"use client";

import { useState } from "react";
import {
    crmApi,
    format,
    usdToRub,
    useCrmAction,
    useUsdtRate,
    type OpeningBalance,
} from "@/entities/crm";
import {
    AdminButton,
    AdminDatePicker,
    AdminField,
    AdminInput,
    AdminModal,
    AdminSectionCard,
    AdminSegmentedControl,
} from "@/shared/admin";
import { todayMskIso } from "@/shared/lib/report-period";
import { getErrorMessage, parseRubles, toRublesInput } from "@/shared/utils";

/** Пустое поле — ноль, не число — null */
const toMinor = (value: string) => (value.trim() ? parseRubles(value) : 0);

const OpeningModal = ({
    opening,
    onClose,
}: {
    opening: OpeningBalance | null;
    onClose: () => void;
}) => {
    const today = todayMskIso();
    const [day, setDay] = useState(opening?.day ?? today);
    const [ip, setIp] = useState(toRublesInput(opening?.ip));
    const [card, setCard] = useState(toRublesInput(opening?.card ?? undefined));
    // Записанный остаток открываем в рублях, чтобы курс его не сдвинул
    const [inUsd, setInUsd] = useState(!opening?.usdt);
    const [usdt, setUsdt] = useState(toRublesInput(opening?.usdt || undefined));
    const [showErrors, setShowErrors] = useState(false);
    const live = useUsdtRate();
    const rate = live.data?.rate ?? null;
    const save = useCrmAction(crmApi.saveOpening, {
        success: "Остатки сохранены",
        silentError: true,
        onDone: onClose,
    });

    const sums = { ip: toMinor(ip), card: toMinor(card) };
    const typed = toMinor(usdt);
    const usdtSum = !typed || !inUsd ? typed : rate && usdToRub(typed, rate);
    const bad = (sum: number | null) =>
        showErrors && (sum === null || sum < 0) ? "Сумма числом" : undefined;

    const submit = () => {
        setShowErrors(true);
        if (sums.ip === null || sums.card === null || usdtSum === null) return;
        if (!day || Math.min(sums.ip, sums.card, usdtSum) < 0) return;
        save.mutate({ day, ip: sums.ip, card: sums.card, usdt: usdtSum });
    };

    return (
        <AdminModal
            isOpen
            title="Остатки на старте"
            confirmText="Сохранить"
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <AdminField
                label="На утро какого дня"
                hint="Операции до этого дня в остаток уже входят, второй раз CRM их не посчитает"
            >
                <AdminDatePicker value={day} onChange={setDay} max={today} />
            </AdminField>
            <AdminField
                label="На счёте ИП, ₽"
                hint="Все деньги, вместе с разложенными по фондам"
            >
                <AdminInput
                    autoFocus
                    inputMode="decimal"
                    placeholder="0"
                    value={ip}
                    onChange={(event) => setIp(event.target.value)}
                    error={bad(sums.ip)}
                />
            </AdminField>
            <AdminField label="На карте, ₽">
                <AdminInput
                    inputMode="decimal"
                    placeholder="0"
                    value={card}
                    onChange={(event) => setCard(event.target.value)}
                    error={bad(sums.card)}
                />
            </AdminField>
            <AdminField
                label="В USDT"
                as="div"
                hint={
                    !inUsd
                        ? "Сумма в рублях, как записана"
                        : rate
                          ? `1 USDT = ${format.rate(rate)} по текущему курсу${typed ? ` · в рублях ${format.rub(usdtSum ?? 0)}` : ""}`
                          : live.isLoading
                            ? "Загружаем курс USDT…"
                            : "Курс не загрузился, укажите сумму в рублях"
                }
            >
                <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                        <AdminInput
                            aria-label="Остаток в USDT"
                            inputMode="decimal"
                            placeholder="0"
                            value={usdt}
                            onChange={(event) => setUsdt(event.target.value)}
                            error={bad(typed)}
                        />
                    </div>
                    <AdminSegmentedControl
                        size="sm"
                        tone="muted"
                        aria-label="Валюта остатка"
                        value={inUsd ? "usd" : "rub"}
                        onChange={(value) => {
                            setInUsd(value === "usd");
                            setUsdt("");
                        }}
                        options={[
                            { value: "usd", label: "$" },
                            { value: "rub", label: "₽" },
                        ]}
                    />
                </div>
            </AdminField>
        </AdminModal>
    );
};

/** Сколько денег было, когда начали вести CRM */
export const OpeningBalanceCard = ({
    opening,
    canEdit,
}: {
    opening: OpeningBalance | null;
    canEdit: boolean;
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const rows = opening
        ? [
              { label: "На счёте ИП", value: opening.ip },
              { label: "На карте", value: opening.card },
              { label: "В USDT", value: opening.usdt },
          ]
        : [];
    return (
        <AdminSectionCard
            title="Остатки на старте"
            description={
                opening
                    ? `На утро ${format.day(opening.day)}. От них CRM считает деньги на счёте`
                    : "Не заданы: деньги на счёте CRM считает с нуля"
            }
            actions={
                canEdit && (
                    <AdminButton
                        variant="secondary"
                        onClick={() => setIsOpen(true)}
                    >
                        {opening ? "Изменить" : "Задать"}
                    </AdminButton>
                )
            }
        >
            {opening && (
                <dl>
                    {rows.map(
                        ({ label, value }) =>
                            value !== null && (
                                <div
                                    key={label}
                                    className="flex justify-between gap-4 border-b border-line-soft py-3 text-[15px] last:border-0"
                                >
                                    <dt className="text-muted">{label}</dt>
                                    <dd className="text-right font-medium tabular-nums">
                                        {format.rub(value)}
                                    </dd>
                                </div>
                            ),
                    )}
                </dl>
            )}
            {isOpen && (
                <OpeningModal
                    opening={opening}
                    onClose={() => setIsOpen(false)}
                />
            )}
        </AdminSectionCard>
    );
};
