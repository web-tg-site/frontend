"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
    crmApi,
    format,
    monthShort,
    MonthSelect,
    thisMonth,
    useCostItems,
    useCrmAction,
    useFunds,
    type CostGroup,
    type CostItem,
    type CostMethod,
    type CostValue,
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
    AdminSelect,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { getErrorMessage, parseRubles, toRublesInput } from "@/shared/utils";
import { FinanceTabs } from "./finance-tabs";

const GROUPS: { value: CostGroup; label: string; hint: string }[] = [
    {
        value: "fixed",
        label: "Постоянные расходы",
        hint: "Повторяются каждый месяц и уменьшают EBITDA",
    },
    {
        value: "variable",
        label: "Переменные расходы",
        hint: "Меняются от месяца к месяцу и уменьшают EBITDA",
    },
    {
        value: "reserve",
        label: "Резервы",
        hint: "При закрытии месяца деньги уходят в фонд. Расходом становится только трата",
    },
    {
        value: "debt",
        label: "Гашение долга",
        hint: "Откладываем в фонд, из него платим по долгам. В расходы не попадает",
    },
    {
        value: "amortization",
        label: "Амортизация",
        hint: "Считается после EBITDA",
    },
    {
        value: "interest",
        label: "Проценты по кредитам",
        hint: "Считаются после EBITDA. Платежи берутся из «Долгов и активов»",
    },
];
const TO_FUND: CostGroup[] = ["reserve", "debt", "amortization"];

const parsePercent = (value: string) => {
    const number = Number(value.trim().replace(",", "."));
    return value.trim() && number >= 0 && number <= 100 ? number : null;
};

const valueLabel = (value: CostValue) =>
    value.method === "amount"
        ? `${format.rub(value.amount)} в месяц`
        : value.method === "percent"
          ? `${format.percent(value.percent)} от валовой`
          : "Вносим вручную";

const ItemModal = ({
    item,
    onClose,
}: {
    item?: CostItem;
    onClose: () => void;
}) => {
    const { data: funds, isLoading } = useFunds();
    const now = thisMonth();
    const started = item?.value?.validFrom.slice(0, 7);
    const [name, setName] = useState(item?.name ?? "");
    const [group, setGroup] = useState<CostGroup>(item?.group ?? "fixed");
    const [method, setMethod] = useState<CostMethod>(
        item?.value?.method ?? "amount",
    );
    const [amount, setAmount] = useState(
        toRublesInput(item?.value?.amount || null),
    );
    const [percent, setPercent] = useState(
        item?.value?.percent
            ? String(item.value.percent).replace(".", ",")
            : "",
    );
    const [month, setMonth] = useState(
        started && started > now ? started : now,
    );
    const [fundId, setFundId] = useState(item?.fundId ?? null);
    const [offbookFundId, setOffbookFundId] = useState(
        item?.offbookFundId ?? null,
    );
    const [showErrors, setShowErrors] = useState(false);
    const save = useCrmAction(crmApi.saveCostItem, {
        success: item ? "Статья сохранена" : "Статья добавлена",
        silentError: true,
        onDone: onClose,
    });

    const saves = TO_FUND.includes(group);
    const kopecks = parseRubles(amount);
    const share = parsePercent(percent);
    const valueOk =
        method === "manual" ||
        (method === "amount" ? (kopecks ?? 0) > 0 : (share ?? 0) > 0);

    const fundOptions = (offbook: boolean) => [
        { value: 0, label: saves ? "Не откладываем" : "Со счёта" },
        ...(funds?.funds ?? [])
            .filter((fund) => !fund.archived && fund.offbook === offbook)
            .map((fund) => ({ value: fund.id, label: fund.name })),
    ];

    const changeGroup = (next: CostGroup) => {
        setGroup(next);
        // Отложить можно только то, что считается само
        if (["reserve", "debt"].includes(next) && method === "manual") {
            setMethod("percent");
        }
    };

    const submit = () => {
        setShowErrors(true);
        if (!name.trim() || !valueOk) return;
        save.mutate({
            id: item?.id,
            name: name.trim(),
            group,
            method,
            amount: method === "amount" ? (kopecks ?? 0) : 0,
            percent: method === "percent" ? (share ?? 0) : 0,
            month,
            fundId,
            offbookFundId: saves ? offbookFundId : null,
        });
    };

    return (
        <AdminModal
            isOpen
            title={item ? item.name : "Новая статья"}
            confirmText={item ? "Сохранить" : "Добавить"}
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <AdminField label="Название">
                <AdminInput
                    autoFocus={!item}
                    maxLength={100}
                    placeholder="Например, бухгалтерия"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    error={
                        showErrors && !name.trim()
                            ? "Укажите название"
                            : undefined
                    }
                />
            </AdminField>
            <AdminField
                label="Куда относится"
                as="div"
                hint={GROUPS.find((item) => item.value === group)?.hint}
            >
                <AdminSelect
                    value={group}
                    options={GROUPS.map(({ value, label }) => ({
                        value,
                        label,
                    }))}
                    onChange={(value) =>
                        value && changeGroup(value as CostGroup)
                    }
                />
            </AdminField>
            <AdminField label="Как считать" as="div">
                <AdminSegmentedControl<CostMethod>
                    aria-label="Как считать статью"
                    tone="muted"
                    value={method}
                    onChange={setMethod}
                    options={[
                        { value: "amount", label: "Сумма в месяц" },
                        { value: "percent", label: "% от валовой" },
                        ...(["reserve", "debt"].includes(group)
                            ? []
                            : [{ value: "manual" as const, label: "Вручную" }]),
                    ]}
                />
            </AdminField>
            {method === "amount" && (
                <AdminField label="Сумма в месяц, ₽">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="50 000"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        error={
                            showErrors && !valueOk
                                ? "Сумма больше нуля"
                                : undefined
                        }
                    />
                </AdminField>
            )}
            {method === "percent" && (
                <AdminField label="Процент от валовой прибыли">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="5"
                        value={percent}
                        onChange={(event) => setPercent(event.target.value)}
                        error={
                            showErrors && !valueOk
                                ? "Число от 0 до 100"
                                : undefined
                        }
                    />
                </AdminField>
            )}
            <AdminField
                label="Считать так с месяца"
                as="div"
                hint="Прошлые месяцы не меняются"
            >
                <MonthSelect value={month} onChange={setMonth} />
            </AdminField>
            {group !== "interest" && (
                <AdminField
                    label={saves ? "В какой фонд откладываем" : "Откуда платим"}
                    as="div"
                    hint={
                        saves
                            ? "Деньги с ИП уйдут сюда при закрытии месяца"
                            : "Расход из этого фонда сам попадёт в эту статью"
                    }
                >
                    <AdminSelect
                        isLoading={isLoading}
                        value={fundId ?? 0}
                        options={fundOptions(false)}
                        onChange={(value) => setFundId(Number(value) || null)}
                    />
                </AdminField>
            )}
            {saves && funds?.canOffbook && (
                <AdminField
                    label="Фонд для карты и USDT"
                    as="div"
                    hint="Доля с карты и USDT копится отдельно, бухгалтеры её не видят"
                >
                    <AdminSelect
                        isLoading={isLoading}
                        value={offbookFundId ?? 0}
                        options={fundOptions(true)}
                        onChange={(value) =>
                            setOffbookFundId(Number(value) || null)
                        }
                    />
                </AdminField>
            )}
        </AdminModal>
    );
};

export const FinanceItems = () => {
    const { confirm } = useConfirm();
    const { data, isLoading, isError } = useCostItems();
    const { data: funds } = useFunds();
    const [modal, setModal] = useState<CostItem | "new" | null>(null);
    const remove = useCrmAction(crmApi.deleteCostItem, {
        success: "Статья убрана",
    });

    const fundName = (id: number | null) =>
        funds?.funds.find((fund) => fund.id === id)?.name;

    const note = (item: CostItem) => {
        const names = [item.fundId, item.offbookFundId]
            .map(fundName)
            .filter(Boolean)
            .map((name) => `«${name}»`);
        const parts = [];
        if (names.length) {
            parts.push(
                `${TO_FUND.includes(item.group) ? "В фонд" : "Из фонда"} ${names.join(" и ")}`,
            );
        } else if (["reserve", "debt"].includes(item.group)) {
            parts.push("Фонд не выбран");
        }
        const from = item.value?.validFrom.slice(0, 7);
        if (from && data && from > data.month) {
            parts.push(`с ${monthShort(from)}`);
        }
        if (item.next) {
            parts.push(
                `с ${monthShort(item.next.validFrom)} будет ${valueLabel(item.next).toLowerCase()}`,
            );
        }
        return parts.join(", ");
    };

    const askRemove = (item: CostItem) =>
        confirm({
            title: `Убрать статью «${item.name}»?`,
            description:
                "С этого месяца она не попадёт в отчёт. Прошлые месяцы не изменятся.",
            confirmText: "Убрать",
            cancelText: "Назад",
            onConfirm: async () => {
                await remove.mutateAsync(item.id).catch(() => undefined);
            },
        });

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                className="mb-1"
                title="Финансы"
                description="Настраиваем один раз, дальше отчёт считает статьи сам"
                actions={
                    data?.canEdit && (
                        <AdminButton onClick={() => setModal("new")}>
                            <Plus size={16} /> Статья
                        </AdminButton>
                    )
                }
            />
            <FinanceTabs />

            {isLoading ? (
                <AdminLoading />
            ) : isError || !data ? (
                <p className="py-20 text-center text-muted">
                    Не удалось загрузить статьи
                </p>
            ) : (
                <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                    {GROUPS.map((group) => {
                        const items = data.items.filter(
                            (item) => item.group === group.value,
                        );
                        if (!items.length) return null;
                        return (
                            <AdminSectionCard
                                key={group.value}
                                title={group.label}
                                description={group.hint}
                            >
                                {items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-3 border-b border-line-soft py-3 text-[15px] tabular-nums last:border-0"
                                    >
                                        <span className="min-w-0 flex-1">
                                            {item.name}
                                            {note(item) && (
                                                <small className="block text-xs text-muted">
                                                    {note(item)}
                                                </small>
                                            )}
                                        </span>
                                        <b className="text-right font-semibold">
                                            {item.value
                                                ? valueLabel(item.value)
                                                : "—"}
                                        </b>
                                        {data.canEdit && (
                                            <span className="flex gap-1.5">
                                                <AdminIconButton
                                                    label={`Изменить: ${item.name}`}
                                                    onClick={() =>
                                                        setModal(item)
                                                    }
                                                >
                                                    <Pencil size={15} />
                                                </AdminIconButton>
                                                <AdminIconButton
                                                    label={`Убрать: ${item.name}`}
                                                    tone="danger"
                                                    onClick={() =>
                                                        askRemove(item)
                                                    }
                                                >
                                                    <Trash2 size={15} />
                                                </AdminIconButton>
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </AdminSectionCard>
                        );
                    })}
                    <AdminSectionCard
                        title="Считаются сами"
                        description="Бонусы из профилей менеджеров, сбор и издержки перевода по ставкам, БЭК из карточек РК"
                    >
                        {data.auto.length === 0 && (
                            <p className="text-[15px] text-muted">
                                В этом месяце таких расходов пока нет.
                            </p>
                        )}
                        {data.auto.map((item) => (
                            <div
                                key={item.name}
                                className="flex justify-between gap-4 border-b border-line-soft py-3 text-[15px] tabular-nums last:border-0"
                            >
                                <span>{item.name}</span>
                                <b className="font-semibold">
                                    {format.rub(item.amount)}
                                </b>
                            </div>
                        ))}
                    </AdminSectionCard>
                </div>
            )}

            {modal && (
                <ItemModal
                    item={modal === "new" ? undefined : modal}
                    onClose={() => setModal(null)}
                />
            )}
        </div>
    );
};
