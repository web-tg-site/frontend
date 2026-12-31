"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import {
    crmApi,
    format,
    MonthSelect,
    useCrmAction,
    useFinanceSettings,
    type FinanceRate,
    type ManagerBase,
    type TaxMode,
} from "@/entities/crm";
import {
    AdminButton,
    AdminField,
    AdminIconButton,
    AdminInput,
    AdminLoading,
    AdminModal,
    AdminPageHeader,
    AdminSectionCard,
    AdminSegmentedControl,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { todayMskIso } from "@/shared/lib/report-period";
import { getErrorMessage } from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { SettingsTabs } from "@/widgets/settings-tabs";
import { OpeningBalanceCard } from "./opening-balance";

const TAX_LABELS: Record<TaxMode, string> = {
    none: "Не считаем",
    usn: "УСН и НДС",
    income: "С дохода",
    profit: "С прибыли",
};

const BONUS_LABELS: Record<ManagerBase, string> = {
    margin: "С маржи",
    payment: "С оплаты клиента",
};

const month = (iso: string) => iso.slice(0, 7).split("-").reverse().join(".");

const toPercent = (value: string) => {
    const clean = value.trim().replace(",", ".");
    const number = Number(clean || 0);
    return Number.isFinite(number) && number >= 0 && number <= 100
        ? number
        : null;
};

const summary = (rate: FinanceRate) =>
    [
        rate.taxMode === "none"
            ? "налог не считаем"
            : rate.taxMode === "usn"
              ? `налог ${format.percent(rate.taxPercent)}, НДС ${format.percent(rate.vatPercent)}`
              : `налог ${format.percent(rate.taxPercent)} ${TAX_LABELS[rate.taxMode].toLowerCase()}`,
        `сбор ${format.percent(rate.levyPercent)}`,
        `бонус ${format.percent(rate.managerPercent)}`,
    ].join(", ");

interface RateModalProps {
    /** Откуда берём начальные значения. */
    latest?: FinanceRate;
    month: string;
    /** Открыты карта и USDT */
    offbook: boolean;
    onClose: () => void;
}

const RateModal = ({ latest, month, offbook, onClose }: RateModalProps) => {
    const [from, setFrom] = useState(month);
    const [taxMode, setTaxMode] = useState<TaxMode>(latest?.taxMode ?? "none");
    const [tax, setTax] = useState(String(latest?.taxPercent ?? ""));
    const [levy, setLevy] = useState(String(latest?.levyPercent ?? ""));
    const [bonus, setBonus] = useState(String(latest?.managerPercent ?? ""));
    const [bonusBase, setBonusBase] = useState<ManagerBase>(
        latest?.managerBase ?? "margin",
    );
    const [vat, setVat] = useState(String(latest?.vatPercent ?? 5));
    const [agencyVatFull, setAgencyVatFull] = useState(
        latest?.agencyVatFull ?? false,
    );
    const [card, setCard] = useState(String(latest?.cardCostPercent ?? 7));
    const [usdt, setUsdt] = useState(String(latest?.usdtCostPercent ?? 5));
    const [usdtTax, setUsdtTax] = useState(String(latest?.usdtTaxPercent ?? 0));
    const [formError, setFormError] = useState<string | null>(null);

    const save = useCrmAction(crmApi.saveRate, {
        success: "Ставки сохранены",
        silentError: true,
        onDone: onClose,
    });

    const submit = () => {
        const values = [tax, levy, bonus, vat, card, usdt, usdtTax].map(
            toPercent,
        );
        if (!from) return setFormError("Укажите месяц");
        if (values.includes(null)) {
            return setFormError("Проценты указываются числом от 0 до 100");
        }
        setFormError(null);
        save.mutate({
            month: from,
            taxMode,
            taxPercent: values[0] ?? 0,
            levyPercent: values[1] ?? 0,
            managerPercent: values[2] ?? 0,
            managerBase: bonusBase,
            vatPercent: values[3] ?? 0,
            agencyVatFull,
            ...(offbook && {
                cardCostPercent: values[4] ?? 0,
                usdtCostPercent: values[5] ?? 0,
                usdtTaxPercent: values[6] ?? 0,
            }),
        });
    };

    const error = formError ?? getErrorMessage(save.error);

    return (
        <AdminModal
            isOpen
            title="Ставки"
            error={error}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <AdminField
                label="Действуют с месяца"
                as="div"
                hint="Прошлые месяцы не пересчитываются."
            >
                <MonthSelect value={from} onChange={setFrom} />
            </AdminField>

            <AdminField label="Рекламный сбор, %">
                <AdminInput
                    inputMode="decimal"
                    placeholder="0"
                    value={levy}
                    onChange={(event) => setLevy(event.target.value)}
                />
            </AdminField>
            <AdminField label="Налог" as="div">
                <AdminSegmentedControl<TaxMode>
                    aria-label="Как считать налог"
                    tone="muted"
                    value={taxMode}
                    onChange={(mode) => {
                        setTaxMode(mode);
                        // Ставка бухгалтера, её можно поменять
                        if (mode === "usn" && !Number(tax)) setTax("15");
                    }}
                    options={[
                        { value: "none", label: TAX_LABELS.none },
                        { value: "usn", label: TAX_LABELS.usn },
                        { value: "income", label: TAX_LABELS.income },
                        { value: "profit", label: TAX_LABELS.profit },
                    ]}
                />
            </AdminField>
            <AdminField label="Ставка налога, %">
                <AdminInput
                    inputMode="decimal"
                    placeholder="0"
                    disabled={taxMode === "none"}
                    value={taxMode === "none" ? "" : tax}
                    onChange={(event) => setTax(event.target.value)}
                />
            </AdminField>
            {taxMode === "usn" && (
                <>
                    <p className="rounded-2xl bg-surface-2 px-4 py-3 text-[13px] text-muted">
                        НДС уже внутри оплаты: при 5 % это оплата × 5 / 105.
                        Налог берём с оплаты без НДС минус выплаты админам. Так
                        считаем ИП и карту.
                    </p>
                    <AdminField label="НДС, %">
                        <AdminInput
                            inputMode="decimal"
                            placeholder="5"
                            value={vat}
                            onChange={(event) => setVat(event.target.value)}
                        />
                    </AdminField>
                    <AdminField label="НДС по агентскому договору" as="div">
                        <AdminSegmentedControl<"part" | "full">
                            aria-label="НДС по агентскому договору"
                            tone="muted"
                            value={agencyVatFull ? "full" : "part"}
                            onChange={(value) =>
                                setAgencyVatFull(value === "full")
                            }
                            options={[
                                {
                                    value: "part",
                                    label: "С вознаграждения",
                                },
                                { value: "full", label: "Со всей оплаты" },
                            ]}
                        />
                    </AdminField>
                    {offbook && (
                        <AdminField
                            label="Свой налог с USDT, %"
                            hint="С нашей части после издержек перевода, без НДС"
                        >
                            <AdminInput
                                inputMode="decimal"
                                placeholder="0"
                                value={usdtTax}
                                onChange={(event) =>
                                    setUsdtTax(event.target.value)
                                }
                            />
                        </AdminField>
                    )}
                </>
            )}
            {offbook && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <AdminField
                        label="Издержки с карты, %"
                        hint="С нашей части, после выплаты админу"
                    >
                        <AdminInput
                            inputMode="decimal"
                            placeholder="7"
                            value={card}
                            onChange={(event) => setCard(event.target.value)}
                        />
                    </AdminField>
                    <AdminField
                        label="Издержки с USDT, %"
                        hint="С нашей части, после выплаты админу"
                    >
                        <AdminInput
                            inputMode="decimal"
                            placeholder="5"
                            value={usdt}
                            onChange={(event) => setUsdt(event.target.value)}
                        />
                    </AdminField>
                </div>
            )}
            <AdminField
                label="Бонус менеджера считается"
                as="div"
                hint="Общая ставка. Свой процент задают в профиле сотрудника"
            >
                <AdminSegmentedControl<ManagerBase>
                    aria-label="База бонуса менеджера"
                    tone="muted"
                    value={bonusBase}
                    onChange={setBonusBase}
                    options={[
                        { value: "margin", label: BONUS_LABELS.margin },
                        {
                            value: "payment",
                            label: BONUS_LABELS.payment,
                        },
                    ]}
                />
            </AdminField>
            <AdminField label="Бонус менеджера, %">
                <AdminInput
                    inputMode="decimal"
                    placeholder="0"
                    value={bonus}
                    onChange={(event) => setBonus(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};

const Row = ({ label, value }: { label: string; value: string }) => (
    <div className="flex justify-between gap-4 border-b border-line-soft py-3 text-[15px] last:border-0">
        <dt className="text-muted">{label}</dt>
        <dd className="text-right font-medium tabular-nums">{value}</dd>
    </div>
);

export const FinanceSettings = () => {
    const { confirm } = useConfirm();
    const { data, isLoading } = useFinanceSettings();
    const { data: profile } = useAdminProfile();
    const offbook = profile?.access.includes("offbook_money") ?? false;
    const [modal, setModal] = useState<Omit<
        RateModalProps,
        "onClose" | "offbook"
    > | null>(null);
    const deleteRate = useCrmAction(crmApi.deleteRate, {
        success: "Ставки удалены",
    });

    const thisMonth = todayMskIso().slice(0, 7);
    const rates = [...(data?.rates ?? [])].sort((a, b) =>
        b.validFrom.localeCompare(a.validFrom),
    );
    const current = rates.find(
        (rate) => rate.validFrom.slice(0, 7) <= thisMonth,
    );

    // Правим действующие ставки: с этого месяца, прошлое не меняется
    const edit = () => setModal({ latest: current, month: thisMonth });

    const askDelete = (rate: FinanceRate) =>
        confirm({
            title: `Удалить ставки с ${month(rate.validFrom)}?`,
            description:
                "Прибыль за эти месяцы пересчитается по предыдущим ставкам.",
            confirmText: "Удалить",
            cancelText: "Назад",
            onConfirm: async () => {
                await deleteRate.mutateAsync(rate.id).catch(() => undefined);
            },
        });

    return (
        <div>
            <AdminPageHeader title="Настройки" />
            <SettingsTabs />

            {isLoading ? (
                <AdminLoading />
            ) : !data ? (
                <p className="py-20 text-center text-muted">
                    Не удалось загрузить настройки
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <AdminSectionCard
                        title="Ставки"
                        description={
                            current
                                ? `Действуют с ${month(current.validFrom)}`
                                : "Ещё не заданы: пока считаем их нулевыми"
                        }
                        actions={
                            <AdminButton variant="secondary" onClick={edit}>
                                {current ? "Изменить" : "Задать"}
                            </AdminButton>
                        }
                    >
                        <dl>
                            <Row
                                label="Налог"
                                value={
                                    !current || current.taxMode === "none"
                                        ? "Не считаем"
                                        : current.taxMode === "usn"
                                          ? `${format.percent(current.taxPercent)} УСН и НДС ${format.percent(current.vatPercent)}`
                                          : `${format.percent(current.taxPercent)} ${TAX_LABELS[current.taxMode].toLowerCase()}`
                                }
                            />
                            <Row
                                label="Рекламный сбор"
                                value={format.percent(
                                    current?.levyPercent ?? 0,
                                )}
                            />
                            {offbook && (
                                <Row
                                    label="Издержки перевода"
                                    value={`карта ${format.percent(current?.cardCostPercent ?? 7)}, USDT ${format.percent(current?.usdtCostPercent ?? 5)}`}
                                />
                            )}
                            {offbook && current?.taxMode === "usn" && (
                                <Row
                                    label="Налог с USDT"
                                    value={format.percent(
                                        current.usdtTaxPercent,
                                    )}
                                />
                            )}
                            <Row
                                label="Бонус менеджера"
                                value={`${format.percent(current?.managerPercent ?? 0)}${current?.managerPercent ? ` ${BONUS_LABELS[current.managerBase].toLowerCase()}` : ""}`}
                            />
                        </dl>
                    </AdminSectionCard>

                    <OpeningBalanceCard
                        opening={data.opening}
                        canEdit={profile?.type === "founder"}
                    />

                    {rates.length > 0 && (
                        <AdminSectionCard title="История ставок">
                            {rates.map((rate) => (
                                <div
                                    key={rate.id}
                                    className="flex items-center gap-2 border-b border-line-soft py-3 text-[15px] last:border-0"
                                >
                                    <span className="min-w-0 flex-1">
                                        <b className="font-medium">
                                            С {month(rate.validFrom)}
                                        </b>
                                        <small className="block text-[13px] text-muted">
                                            {summary(rate)}
                                        </small>
                                    </span>
                                    <AdminIconButton
                                        label={`Изменить ставки с ${month(rate.validFrom)}`}
                                        onClick={() =>
                                            setModal({
                                                latest: rate,
                                                month: rate.validFrom.slice(
                                                    0,
                                                    7,
                                                ),
                                            })
                                        }
                                    >
                                        <Pencil size={15} />
                                    </AdminIconButton>
                                    <AdminIconButton
                                        label={`Удалить ставки с ${month(rate.validFrom)}`}
                                        tone="danger"
                                        onClick={() => askDelete(rate)}
                                    >
                                        <Trash2 size={15} />
                                    </AdminIconButton>
                                </div>
                            ))}
                        </AdminSectionCard>
                    )}

                    <AdminSectionCard
                        title="Журнал"
                        description="Кто и что менял в РК и деньгах"
                    >
                        {data.log.length === 0 && (
                            <p className="text-[15px] text-muted">
                                Записей пока нет.
                            </p>
                        )}
                        <ul className="custom-scrollbar max-h-[420px] overflow-y-auto pr-2">
                            {data.log.map((item) => (
                                <li
                                    key={item.id}
                                    className="border-b border-line-soft py-3 text-[15px] last:border-0"
                                >
                                    {item.text}
                                    <small className="block text-xs text-muted">
                                        {item.adminName},{" "}
                                        {format.moment(item.createdAt)}
                                    </small>
                                </li>
                            ))}
                        </ul>
                    </AdminSectionCard>
                </div>
            )}

            {modal && (
                <RateModal
                    {...modal}
                    offbook={offbook}
                    onClose={() => setModal(null)}
                />
            )}
        </div>
    );
};
