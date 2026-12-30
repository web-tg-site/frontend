"use client";

import { useState } from "react";
import {
    crmApi,
    format,
    monthShort,
    MonthSelect,
    thisMonth,
    useBonusRates,
    useCrmAction,
    type BonusRate,
    type ManagerBase,
} from "@/entities/crm";
import {
    AdminButton,
    AdminField,
    AdminInput,
    AdminSegmentedControl,
} from "@/shared/admin";

const BASES: Record<ManagerBase, string> = {
    margin: "С маржи",
    payment: "С оплаты клиента",
};

const Form = ({
    personId,
    rates,
}: {
    personId: number;
    rates: BonusRate[];
}) => {
    const now = thisMonth();
    const current = rates.find((rate) => rate.month <= now) ?? rates[0];
    const [percent, setPercent] = useState(
        current ? String(current.percent).replace(".", ",") : "",
    );
    const [base, setBase] = useState<ManagerBase>(current?.base ?? "margin");
    const [month, setMonth] = useState(now);
    const [showErrors, setShowErrors] = useState(false);
    const save = useCrmAction(crmApi.saveBonusRate, {
        success: "Процент менеджера сохранён",
    });
    const value = Number(percent.trim().replace(",", "."));
    const isValid = Boolean(percent.trim()) && value >= 0 && value <= 100;

    return (
        <section className="mt-2 grid gap-4 rounded-[20px] bg-surface-2/60 p-4">
            <div>
                <h4 className="text-[15px] font-semibold">Процент со сделки</h4>
                <p className="mt-1 text-[13px] text-muted">
                    {rates.length
                        ? rates
                              .map(
                                  (rate) =>
                                      `${format.percent(rate.percent)} ${BASES[rate.base].toLowerCase()} с ${monthShort(rate.month)}`,
                              )
                              .join(", ")
                        : "Пока действует общая ставка из настроек"}
                </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="Процент">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="5"
                        value={percent}
                        onChange={(event) => setPercent(event.target.value)}
                        error={
                            showErrors && !isValid
                                ? "Число от 0 до 100"
                                : undefined
                        }
                    />
                </AdminField>
                <AdminField label="С месяца" as="div">
                    <MonthSelect value={month} onChange={setMonth} />
                </AdminField>
            </div>
            <AdminField label="Считать" as="div">
                <AdminSegmentedControl<ManagerBase>
                    aria-label="От чего считать процент"
                    value={base}
                    onChange={setBase}
                    options={[
                        { value: "margin", label: BASES.margin },
                        { value: "payment", label: BASES.payment },
                    ]}
                />
            </AdminField>
            <AdminButton
                variant="secondary"
                loading={save.isPending}
                onClick={() => {
                    setShowErrors(true);
                    if (isValid) {
                        save.mutate({ personId, percent: value, base, month });
                    }
                }}
            >
                Сохранить процент
            </AdminButton>
        </section>
    );
};

/** Свой процент менеджера: важнее общей ставки, прошлые месяцы не меняет */
export const BonusField = ({ personId }: { personId: number }) => {
    const { data } = useBonusRates(personId);
    return data ? (
        <Form key={data.length} personId={personId} rates={data} />
    ) : null;
};
