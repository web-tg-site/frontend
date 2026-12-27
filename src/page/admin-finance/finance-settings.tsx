"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { SettingsTabs } from "@/widgets/settings-tabs";

const TAX_LABELS: Record<TaxMode, string> = {
    none: "Не считаем",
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
            : `налог ${format.percent(rate.taxPercent)} ${TAX_LABELS[rate.taxMode].toLowerCase()}`,
        `сбор ${format.percent(rate.levyPercent)}`,
        `бонус ${format.percent(rate.managerPercent)}`,
        ...rate.shares.map(
            (share) => `${share.name} ${format.percent(share.percent)}`,
        ),
    ].join(", ");

interface RateModalProps {
    /** Что правим; остальное сохраняется как было. */
    part: "rates" | "shares";
    /** Откуда берём начальные значения. */
    latest?: FinanceRate;
    month: string;
    onClose: () => void;
}

const RateModal = ({ part, latest, month, onClose }: RateModalProps) => {
    const [from, setFrom] = useState(month);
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
        onDone: onClose,
    });

    const sharesTotal = shares.reduce(
        (total, item) => total + (toPercent(item.percent) ?? 0),
        0,
    );

    const patchShare = (index: number, patch: object) =>
        setShares((current) =>
            current.map((item, i) =>
                i === index ? { ...item, ...patch } : item,
            ),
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
        <AdminModal
            isOpen
            title={part === "rates" ? "Ставки" : "Доли основателей"}
            error={error}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <AdminField
                label="Действуют с месяца"
                hint="Прошлые месяцы не пересчитываются."
            >
                <AdminInput
                    type="month"
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                />
            </AdminField>

            {part === "rates" ? (
                <>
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
                </>
            ) : (
                <>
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
                                        patchShare(index, {
                                            name: event.target.value,
                                        })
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
                                        setShares(
                                            shares.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                >
                                    <Trash2 size={15} />
                                </AdminIconButton>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <AdminButton
                            variant="secondary"
                            onClick={() =>
                                setShares([
                                    ...shares,
                                    { name: "", percent: "" },
                                ])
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
                                Всего {format.percent(sharesTotal)}, должно быть
                                100 %
                            </span>
                        )}
                    </div>
                </>
            )}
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
    const [modal, setModal] = useState<Omit<RateModalProps, "onClose"> | null>(
        null,
    );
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
    const edit = (part: RateModalProps["part"]) =>
        setModal({ part, latest: current, month: thisMonth });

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
                <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                    <AdminSectionCard
                        title="Ставки"
                        description={
                            current
                                ? `Действуют с ${month(current.validFrom)}`
                                : "Ещё не заданы: пока считаем их нулевыми"
                        }
                        actions={
                            <AdminButton
                                variant="secondary"
                                onClick={() => edit("rates")}
                            >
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
                                        : `${format.percent(current.taxPercent)} ${TAX_LABELS[current.taxMode].toLowerCase()}`
                                }
                            />
                            <Row
                                label="Рекламный сбор"
                                value={format.percent(
                                    current?.levyPercent ?? 0,
                                )}
                            />
                            <Row
                                label="Бонус менеджера"
                                value={`${format.percent(current?.managerPercent ?? 0)}${current?.managerPercent ? ` ${BONUS_LABELS[current.managerBase].toLowerCase()}` : ""}`}
                            />
                        </dl>
                    </AdminSectionCard>

                    <AdminSectionCard
                        title="Доли основателей"
                        description="Так делится чистая прибыль"
                        actions={
                            <AdminButton
                                variant="secondary"
                                onClick={() => edit("shares")}
                            >
                                {current?.shares.length ? "Изменить" : "Задать"}
                            </AdminButton>
                        }
                    >
                        {current?.shares.length ? (
                            <dl>
                                {current.shares.map((share) => (
                                    <Row
                                        key={share.name}
                                        label={share.name}
                                        value={format.percent(share.percent)}
                                    />
                                ))}
                            </dl>
                        ) : (
                            <p className="text-[15px] text-muted">
                                Доли ещё не заданы.
                            </p>
                        )}
                    </AdminSectionCard>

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
                                                part: "rates",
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
                        description="Кто и что менял в сделках и деньгах"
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

            {modal && <RateModal {...modal} onClose={() => setModal(null)} />}
        </div>
    );
};
