"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
    crmApi,
    format,
    useCrmAction,
    useFinanceSettings,
    type FinanceRate,
    type ManagerBase,
    type TaxMode,
} from "@/entities/crm";
import {
    AdminButton,
    AdminField,
    AdminFormError,
    AdminIconButton,
    AdminInput,
    AdminLoading,
    AdminPageHeader,
    AdminSectionCard,
    AdminSegmentedControl,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { todayMskIso } from "@/shared/lib/report-period";
import { getErrorMessage } from "@/shared/utils";
import { SettingsTabs } from "@/widgets/settings-tabs";

const TAX_LABELS: Record<TaxMode, string> = {
    none: "Не считаем",
    income: "С дохода",
    profit: "С прибыли",
};

const month = (iso: string) => iso.slice(0, 7).split("-").reverse().join(".");

const toPercent = (value: string) => {
    const clean = value.trim().replace(",", ".");
    const number = Number(clean || 0);
    return Number.isFinite(number) && number >= 0 && number <= 100
        ? number
        : null;
};

const RateForm = ({ latest }: { latest?: FinanceRate }) => {
    const [from, setFrom] = useState(todayMskIso().slice(0, 7));
    const [taxMode, setTaxMode] = useState<TaxMode>(latest?.taxMode ?? "none");
    const [tax, setTax] = useState(String(latest?.taxPercent ?? ""));
    const [levy, setLevy] = useState(String(latest?.levyPercent ?? ""));
    const [bonus, setBonus] = useState(String(latest?.managerPercent ?? ""));
    const [bonusBase, setBonusBase] = useState<ManagerBase>(
        latest?.managerBase ?? "margin",
    );
    const [shares, setShares] = useState(
        latest?.shares.map((item) => ({
            name: item.name,
            percent: String(item.percent),
        })) ?? [],
    );
    const [formError, setFormError] = useState<string | null>(null);

    const save = useCrmAction(crmApi.saveRate, {
        success: "Ставки сохранены",
        silentError: true,
    });

    const sharesTotal = shares.reduce(
        (total, item) => total + (toPercent(item.percent) ?? 0),
        0,
    );

    const patchShare = (index: number, patch: object) =>
        setShares((current) =>
            current.map((item, i) => (i === index ? { ...item, ...patch } : item)),
        );

    const submit = () => {
        const values = [tax, levy, bonus].map(toPercent);
        const parsed = shares.map((item) => ({
            name: item.name.trim(),
            percent: toPercent(item.percent),
        }));
        if (!from) return setFormError("Укажите месяц");
        if ([...values, ...parsed.map((s) => s.percent)].includes(null)) {
            return setFormError("Проценты указываются числом от 0 до 100");
        }
        if (parsed.some((item) => !item.name)) {
            return setFormError("У каждой доли должно быть имя");
        }
        setFormError(null);
        save.mutate({
            month: from,
            taxMode,
            taxPercent: values[0] ?? 0,
            levyPercent: values[1] ?? 0,
            managerPercent: values[2] ?? 0,
            managerBase: bonusBase,
            shares: parsed.map((item) => ({
                name: item.name,
                percent: item.percent ?? 0,
            })),
        });
    };

    const error = formError ?? getErrorMessage(save.error);

    return (
        <AdminSectionCard
            title="Новые ставки и доли"
            description="Действуют с первого числа выбранного месяца. Прошлые месяцы не пересчитываются"
            actions={
                <AdminButton onClick={submit} loading={save.isPending}>
                    Сохранить
                </AdminButton>
            }
        >
            {error && (
                <div className="mb-4">
                    <AdminFormError error={error} />
                </div>
            )}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField label="Действуют с месяца">
                    <AdminInput
                        type="month"
                        value={from}
                        onChange={(event) => setFrom(event.target.value)}
                    />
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
                        onChange={setTaxMode}
                        options={[
                            { value: "none", label: TAX_LABELS.none },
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
                <AdminField label="Бонус менеджера считается" as="div">
                    <AdminSegmentedControl<ManagerBase>
                        aria-label="База бонуса менеджера"
                        tone="muted"
                        value={bonusBase}
                        onChange={setBonusBase}
                        options={[
                            { value: "margin", label: "С маржи" },
                            { value: "payment", label: "С оплаты клиента" },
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
            </div>

            <h3 className="mt-7 mb-3 text-[15px] font-semibold">
                Доли основателей
            </h3>
            <div className="grid gap-2">
                {shares.map((item, index) => (
                    <div
                        key={index}
                        className="grid grid-cols-[minmax(0,1fr)_110px_auto] items-center gap-2"
                    >
                        <AdminInput
                            aria-label="Имя основателя"
                            placeholder="Имя"
                            maxLength={100}
                            value={item.name}
                            onChange={(event) =>
                                patchShare(index, { name: event.target.value })
                            }
                        />
                        <AdminInput
                            aria-label="Доля, %"
                            inputMode="decimal"
                            placeholder="%"
                            value={item.percent}
                            onChange={(event) =>
                                patchShare(index, {
                                    percent: event.target.value,
                                })
                            }
                        />
                        <AdminIconButton
                            label="Убрать"
                            tone="danger"
                            onClick={() =>
                                setShares(shares.filter((_, i) => i !== index))
                            }
                        >
                            <Trash2 size={15} />
                        </AdminIconButton>
                    </div>
                ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4">
                <AdminButton
                    variant="secondary"
                    onClick={() =>
                        setShares([...shares, { name: "", percent: "" }])
                    }
                >
                    <Plus size={16} /> Основатель
                </AdminButton>
                {shares.length > 0 && (
                    <span
                        className={
                            Math.abs(sharesTotal - 100) < 0.001
                                ? "text-[13px] text-muted"
                                : "text-[13px] text-warning"
                        }
                    >
                        Всего {format.percent(sharesTotal)}, должно быть 100 %
                    </span>
                )}
            </div>
        </AdminSectionCard>
    );
};

export const FinanceSettings = () => {
    const { confirm } = useConfirm();
    const { data, isLoading } = useFinanceSettings();
    const deleteRate = useCrmAction(crmApi.deleteRate, {
        success: "Ставки удалены",
    });
    const latest = data?.rates.reduce<FinanceRate | undefined>(
        (last, rate) => (!last || rate.validFrom > last.validFrom ? rate : last),
        undefined,
    );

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
                <div className="grid grid-cols-1 gap-4">
                    <RateForm key={latest?.id ?? "first"} latest={latest} />

                    <AdminSectionCard title="История ставок">
                        {data.rates.length === 0 && (
                            <p className="text-[13px] text-muted">
                                Ставки ещё не заданы: сбор, налог, бонусы и доли
                                пока считаются нулевыми.
                            </p>
                        )}
                        {data.rates.map((rate) => (
                            <div
                                key={rate.id}
                                className="flex items-center gap-4 border-b border-line-soft py-3 text-[15px] last:border-0"
                            >
                                <span className="min-w-0 flex-1">
                                    <b className="font-medium">
                                        С {month(rate.validFrom)}
                                    </b>
                                    <small className="block text-[13px] text-muted">
                                        {[
                                            rate.taxMode === "none"
                                                ? "налог не считаем"
                                                : `налог ${format.percent(rate.taxPercent)} ${TAX_LABELS[rate.taxMode].toLowerCase()}`,
                                            `сбор ${format.percent(rate.levyPercent)}`,
                                            `бонус ${format.percent(rate.managerPercent)}`,
                                            ...rate.shares.map(
                                                (share) =>
                                                    `${share.name} ${format.percent(share.percent)}`,
                                            ),
                                        ].join(", ")}
                                    </small>
                                </span>
                                <AdminIconButton
                                    label="Удалить ставки"
                                    tone="danger"
                                    onClick={() =>
                                        confirm({
                                            title: `Удалить ставки с ${month(rate.validFrom)}?`,
                                            description:
                                                "Прибыль за эти месяцы пересчитается по предыдущим ставкам.",
                                            confirmText: "Удалить",
                                            cancelText: "Назад",
                                            onConfirm: async () => {
                                                await deleteRate
                                                    .mutateAsync(rate.id)
                                                    .catch(() => undefined);
                                            },
                                        })
                                    }
                                >
                                    <Trash2 size={15} />
                                </AdminIconButton>
                            </div>
                        ))}
                    </AdminSectionCard>

                    <AdminSectionCard
                        title="Журнал"
                        description="Кто и что менял в сделках и деньгах"
                    >
                        {data.log.length === 0 && (
                            <p className="text-[13px] text-muted">
                                Записей пока нет.
                            </p>
                        )}
                        <ul>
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
        </div>
    );
};
