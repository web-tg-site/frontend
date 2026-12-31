"use client";

import { useState } from "react";
import { HandCoins, Pencil, Plus, Trash2 } from "lucide-react";
import {
    crmApi,
    format,
    useCrmAction,
    useDebts,
    useFunds,
    type Asset,
    type Debt,
    type DebtKind,
} from "@/entities/crm";
import {
    AdminButton,
    AdminDatePicker,
    AdminField,
    AdminIconButton,
    AdminInput,
    AdminLoading,
    AdminMetricCard,
    AdminModal,
    AdminPageHeader,
    AdminSectionCard,
    AdminSelect,
    AdminTextarea,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { todayMskIso } from "@/shared/lib/report-period";
import { getErrorMessage, parseRubles, toRublesInput } from "@/shared/utils";
import { FinanceTabs } from "./finance-tabs";

const KINDS: Record<DebtKind, string> = {
    credit: "Кредит",
    overdraft: "Овердрафт",
    loan: "Займ",
    partner: "Долг партнёру",
};
const LIST_ROW =
    "flex items-center gap-3 border-b border-line-soft py-3 text-[15px] tabular-nums last:border-0";

/** Пустое поле — null, не число или меньше нуля — undefined */
const optional = (value: string, parse: (value: string) => number | null) => {
    if (!value.trim()) return null;
    const number = parse(value);
    return number === null || number < 0 ? undefined : number;
};
const toNumber = (value: string) => {
    const number = Number(value.trim().replace(",", "."));
    return Number.isFinite(number) && number <= 1000 ? number : null;
};

const DebtModal = ({ debt, onClose }: { debt?: Debt; onClose: () => void }) => {
    const [name, setName] = useState(debt?.name ?? "");
    const [kind, setKind] = useState<DebtKind>(debt?.kind ?? "credit");
    const [balance, setBalance] = useState(toRublesInput(debt?.balance));
    const [limit, setLimit] = useState(toRublesInput(debt?.creditLimit));
    const [rate, setRate] = useState(
        debt?.ratePercent ? String(debt.ratePercent).replace(".", ",") : "",
    );
    const [monthly, setMonthly] = useState(toRublesInput(debt?.monthlyPayment));
    const [dueDate, setDueDate] = useState(debt?.dueDate ?? "");
    const [note, setNote] = useState(debt?.note ?? "");
    const [showErrors, setShowErrors] = useState(false);
    const save = useCrmAction(crmApi.saveDebt, {
        success: debt ? "Долг сохранён" : "Долг добавлен",
        silentError: true,
        onDone: onClose,
    });

    const balanceSum = parseRubles(balance);
    const balanceOk = balanceSum !== null && balanceSum >= 0;
    const creditLimit = optional(limit, parseRubles);
    const ratePercent = optional(rate, toNumber);
    const monthlyPayment = optional(monthly, parseRubles);
    const wrong = (bad: boolean, text: string) =>
        showErrors && bad ? text : undefined;

    const submit = () => {
        setShowErrors(true);
        if (
            !name.trim() ||
            !balanceOk ||
            creditLimit === undefined ||
            ratePercent === undefined ||
            monthlyPayment === undefined
        )
            return;
        save.mutate({
            id: debt?.id,
            name: name.trim(),
            kind,
            balance: balanceSum,
            creditLimit,
            ratePercent,
            monthlyPayment,
            dueDate: dueDate || null,
            note: note.trim(),
        });
    };

    return (
        <AdminModal
            isOpen
            title={debt ? debt.name : "Новый долг"}
            confirmText={debt ? "Сохранить" : "Добавить"}
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <AdminField label="Название или кому должны">
                <AdminInput
                    autoFocus={!debt}
                    maxLength={200}
                    placeholder="Например, кредит в банке"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    error={wrong(!name.trim(), "Укажите название")}
                />
            </AdminField>
            <AdminField label="Вид" as="div">
                <AdminSelect
                    value={kind}
                    options={Object.entries(KINDS).map(([value, label]) => ({
                        value,
                        label,
                    }))}
                    onChange={(value) => value && setKind(value as DebtKind)}
                />
            </AdminField>
            <AdminField
                label="Сколько должны сейчас, ₽"
                hint={
                    kind === "overdraft"
                        ? "Сколько выбрано из лимита. Взяли ещё: впишите новую сумму"
                        : "Платежи, записанные в CRM, уменьшают эту сумму сами"
                }
            >
                <AdminInput
                    inputMode="decimal"
                    placeholder="1 000 000"
                    value={balance}
                    onChange={(event) => setBalance(event.target.value)}
                    error={wrong(!balanceOk, "Сумма числом")}
                />
            </AdminField>
            {kind === "overdraft" && (
                <AdminField label="Лимит, ₽">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="5 000 000"
                        value={limit}
                        onChange={(event) => setLimit(event.target.value)}
                        error={wrong(creditLimit === undefined, "Сумма числом")}
                    />
                </AdminField>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="Ставка, % в год">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="Если есть"
                        value={rate}
                        onChange={(event) => setRate(event.target.value)}
                        error={wrong(ratePercent === undefined, "Число")}
                    />
                </AdminField>
                <AdminField label="Платёж в месяц, ₽">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="Если есть"
                        value={monthly}
                        onChange={(event) => setMonthly(event.target.value)}
                        error={wrong(
                            monthlyPayment === undefined,
                            "Сумма числом",
                        )}
                    />
                </AdminField>
            </div>
            <AdminField label="Вернуть до, необязательно">
                <AdminDatePicker
                    clearable
                    value={dueDate}
                    onChange={setDueDate}
                />
            </AdminField>
            <AdminField label="Заметка, необязательно">
                <AdminTextarea
                    rows={2}
                    maxLength={500}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};

const PayModal = ({ debt, onClose }: { debt: Debt; onClose: () => void }) => {
    const { data: funds, isLoading } = useFunds();
    const [amount, setAmount] = useState("");
    const [interest, setInterest] = useState("");
    const [paidAt, setPaidAt] = useState(todayMskIso());
    const [fundId, setFundId] = useState<number | null>(null);
    const [showErrors, setShowErrors] = useState(false);
    const save = useCrmAction(crmApi.payDebt, {
        success: "Платёж записан",
        silentError: true,
        onDone: onClose,
    });

    const body = optional(amount, parseRubles);
    const extra = optional(interest, parseRubles);
    const total = (body ?? 0) + (extra ?? 0);
    const tooMuch = (body ?? 0) > debt.balance;

    const submit = () => {
        setShowErrors(true);
        if (
            body === undefined ||
            extra === undefined ||
            !total ||
            tooMuch ||
            !paidAt
        )
            return;
        save.mutate({
            id: debt.id,
            amount: body ?? 0,
            interest: extra ?? 0,
            paidAt,
            fundId,
        });
    };

    return (
        <AdminModal
            isOpen
            title={`Платёж: ${debt.name}`}
            confirmText="Записать платёж"
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <AdminField
                    label="В счёт долга, ₽"
                    hint={`Осталось ${format.rub(debt.balance)}`}
                >
                    <AdminInput
                        autoFocus
                        inputMode="decimal"
                        placeholder="100 000"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        error={
                            tooMuch
                                ? "Больше остатка долга"
                                : showErrors && (body === undefined || !total)
                                  ? "Укажите сумму"
                                  : undefined
                        }
                    />
                </AdminField>
                <AdminField label="Проценты, ₽" hint="Попадут в расходы отчёта">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="Если есть"
                        value={interest}
                        onChange={(event) => setInterest(event.target.value)}
                        error={
                            showErrors && extra === undefined
                                ? "Сумма числом"
                                : undefined
                        }
                    />
                </AdminField>
            </div>
            <AdminField label="Дата">
                <AdminDatePicker
                    value={paidAt}
                    onChange={setPaidAt}
                    max={todayMskIso()}
                />
            </AdminField>
            <AdminField label="Откуда платим" as="div">
                <AdminSelect
                    isLoading={isLoading}
                    value={fundId ?? 0}
                    options={[
                        { value: 0, label: "Со счёта" },
                        ...(funds?.funds ?? [])
                            .filter((fund) => !fund.archived)
                            .map((fund) => ({
                                value: fund.id,
                                label: `Фонд «${fund.name}»`,
                                description: `Остаток ${format.rub(fund.balance)}`,
                            })),
                    ]}
                    onChange={(value) => setFundId(Number(value) || null)}
                />
            </AdminField>
        </AdminModal>
    );
};

const AssetModal = ({
    asset,
    onClose,
}: {
    asset?: Asset;
    onClose: () => void;
}) => {
    const [name, setName] = useState(asset?.name ?? "");
    const [note, setNote] = useState(asset?.note ?? "");
    const [value, setValue] = useState(toRublesInput(asset?.value));
    const [showErrors, setShowErrors] = useState(false);
    const save = useCrmAction(crmApi.saveAsset, {
        success: asset ? "Актив сохранён" : "Актив добавлен",
        silentError: true,
        onDone: onClose,
    });
    const sum = parseRubles(value);
    const sumOk = sum !== null && sum >= 0;

    return (
        <AdminModal
            isOpen
            title={asset ? asset.name : "Новый актив"}
            confirmText={asset ? "Сохранить" : "Добавить"}
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={() => {
                setShowErrors(true);
                if (!name.trim() || !sumOk) return;
                save.mutate({
                    id: asset?.id,
                    name: name.trim(),
                    note: note.trim(),
                    value: sum,
                });
            }}
            onClose={onClose}
        >
            <AdminField label="Название">
                <AdminInput
                    autoFocus={!asset}
                    maxLength={200}
                    placeholder="Например, канал «Пульс Москвы»"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    error={
                        showErrors && !name.trim()
                            ? "Укажите название"
                            : undefined
                    }
                />
            </AdminField>
            <AdminField label="Оценка, ₽">
                <AdminInput
                    inputMode="decimal"
                    placeholder="1 000 000"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    error={showErrors && !sumOk ? "Сумма числом" : undefined}
                />
            </AdminField>
            <AdminField label="Заметка, необязательно">
                <AdminInput
                    maxLength={500}
                    placeholder="Например, Telegram-канал"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};

const debtNote = (debt: Debt) =>
    [
        KINDS[debt.kind],
        debt.creditLimit !== null && `лимит ${format.rub(debt.creditLimit)}`,
        debt.ratePercent !== null &&
            `${format.percent(debt.ratePercent)} годовых`,
        debt.monthlyPayment !== null &&
            `платёж ${format.rub(debt.monthlyPayment)} в месяц`,
        debt.dueDate && `до ${format.day(debt.dueDate)}`,
        debt.paid > 0 && `погашено ${format.rub(debt.paid)}`,
        debt.note,
    ]
        .filter(Boolean)
        .join(", ");

type Modal =
    | { kind: "debt"; debt?: Debt }
    | { kind: "pay"; debt: Debt }
    | { kind: "asset"; asset?: Asset };

export const FinanceDebts = () => {
    const { confirm } = useConfirm();
    const { data, isLoading, isError } = useDebts();
    const [modal, setModal] = useState<Modal | null>(null);
    const close = () => setModal(null);
    const deleteDebt = useCrmAction(crmApi.deleteDebt, {
        success: "Долг удалён",
    });
    const deleteAsset = useCrmAction(crmApi.deleteAsset, {
        success: "Актив удалён",
    });

    const ask = (title: string, action: () => Promise<unknown>) =>
        confirm({
            title,
            confirmText: "Удалить",
            cancelText: "Назад",
            onConfirm: async () => {
                await action().catch(() => undefined);
            },
        });

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                className="mb-1"
                title="Финансы"
                description="Сколько должны, чем владеем. Раздел видят только суперадмины"
            />
            <FinanceTabs />

            {isLoading ? (
                <AdminLoading />
            ) : isError || !data ? (
                <p className="py-20 text-center text-muted">
                    Не удалось загрузить долги и активы
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <AdminMetricCard
                            label="Долги"
                            value={format.rub(data.debtTotal)}
                            hint="Кредиты, займы и партнёры"
                        />
                        <AdminMetricCard
                            label="Активы"
                            value={format.rub(data.assetsTotal)}
                            hint="Каналы, деньги и долги клиентов"
                        />
                        <AdminMetricCard
                            emphasis
                            label={
                                data.netDebt >= 0
                                    ? "Чистый долг"
                                    : "Денег больше, чем долгов, на"
                            }
                            value={format.rub(Math.abs(data.netDebt))}
                            hint="Долги и выплаты админам минус деньги"
                        />
                        <AdminMetricCard
                            label="Чистый долг / EBITDA"
                            value={
                                data.debtToEbitda === null
                                    ? "—"
                                    : format.count(
                                          Math.max(0, data.debtToEbitda),
                                      )
                            }
                            muted={data.debtToEbitda === null}
                            hint={
                                data.ebitdaYear === null
                                    ? "Появится, когда закроете первый месяц"
                                    : `EBITDA ${format.rub(data.ebitdaYear)} в год${data.ebitdaMonths < 12 ? `, по ${data.ebitdaMonths} мес.` : ""}`
                            }
                        />
                    </div>

                    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                        <AdminSectionCard
                            title="Долги"
                            actions={
                                <AdminButton
                                    variant="secondary"
                                    onClick={() => setModal({ kind: "debt" })}
                                >
                                    <Plus size={16} /> Долг
                                </AdminButton>
                            }
                        >
                            {data.debts.length === 0 && (
                                <p className="pb-3 text-[15px] text-muted">
                                    Долгов пока не внесли.
                                </p>
                            )}
                            {data.debts.map((debt) => (
                                <div key={debt.id} className={LIST_ROW}>
                                    <span className="min-w-0 flex-1">
                                        {debt.name}
                                        <small className="block text-xs text-muted">
                                            {debtNote(debt)}
                                        </small>
                                    </span>
                                    <b className="font-semibold whitespace-nowrap">
                                        {format.rub(debt.balance)}
                                    </b>
                                    <span className="flex gap-1.5">
                                        <AdminIconButton
                                            label="Записать платёж"
                                            disabled={debt.balance <= 0}
                                            onClick={() =>
                                                setModal({ kind: "pay", debt })
                                            }
                                        >
                                            <HandCoins size={15} />
                                        </AdminIconButton>
                                        <AdminIconButton
                                            label={`Изменить: ${debt.name}`}
                                            onClick={() =>
                                                setModal({ kind: "debt", debt })
                                            }
                                        >
                                            <Pencil size={15} />
                                        </AdminIconButton>
                                        {debt.paid === 0 && (
                                            <AdminIconButton
                                                label={`Удалить: ${debt.name}`}
                                                tone="danger"
                                                onClick={() =>
                                                    ask(
                                                        `Удалить долг «${debt.name}»?`,
                                                        () =>
                                                            deleteDebt.mutateAsync(
                                                                debt.id,
                                                            ),
                                                    )
                                                }
                                            >
                                                <Trash2 size={15} />
                                            </AdminIconButton>
                                        )}
                                    </span>
                                </div>
                            ))}
                            <div className={`${LIST_ROW} text-muted`}>
                                <span className="min-w-0 flex-1">
                                    Должны админам каналов
                                    <small className="block text-xs">
                                        Клиент заплатил, выплаты ещё нет. Из РК
                                    </small>
                                </span>
                                <b className="font-semibold">
                                    {format.rub(data.channelDebt)}
                                </b>
                            </div>
                        </AdminSectionCard>

                        <AdminSectionCard
                            title="Активы"
                            actions={
                                <AdminButton
                                    variant="secondary"
                                    onClick={() => setModal({ kind: "asset" })}
                                >
                                    <Plus size={16} /> Актив
                                </AdminButton>
                            }
                        >
                            {data.assets.map((asset) => (
                                <div key={asset.id} className={LIST_ROW}>
                                    <span className="min-w-0 flex-1">
                                        {asset.name}
                                        {asset.note && (
                                            <small className="block text-xs text-muted">
                                                {asset.note}
                                            </small>
                                        )}
                                    </span>
                                    <b className="font-semibold whitespace-nowrap">
                                        {format.rub(asset.value)}
                                    </b>
                                    <span className="flex gap-1.5">
                                        <AdminIconButton
                                            label={`Изменить: ${asset.name}`}
                                            onClick={() =>
                                                setModal({
                                                    kind: "asset",
                                                    asset,
                                                })
                                            }
                                        >
                                            <Pencil size={15} />
                                        </AdminIconButton>
                                        <AdminIconButton
                                            label={`Удалить: ${asset.name}`}
                                            tone="danger"
                                            onClick={() =>
                                                ask(
                                                    `Удалить актив «${asset.name}»?`,
                                                    () =>
                                                        deleteAsset.mutateAsync(
                                                            asset.id,
                                                        ),
                                                )
                                            }
                                        >
                                            <Trash2 size={15} />
                                        </AdminIconButton>
                                    </span>
                                </div>
                            ))}
                            {[
                                {
                                    name: "Клиенты должны нам",
                                    note: "Из РК",
                                    value: data.receivable,
                                },
                                {
                                    name: "Деньги на счёте и в фондах",
                                    note: data.openingDay
                                        ? `С остатком на ${format.day(data.openingDay)}`
                                        : "Без остатка на старте: задайте его в «Ставках»",
                                    value: data.cash,
                                },
                            ].map((row) => (
                                <div
                                    key={row.name}
                                    className={`${LIST_ROW} text-muted`}
                                >
                                    <span className="min-w-0 flex-1">
                                        {row.name}
                                        <small className="block text-xs">
                                            {row.note}
                                        </small>
                                    </span>
                                    <b className="font-semibold">
                                        {format.rub(row.value)}
                                    </b>
                                </div>
                            ))}
                        </AdminSectionCard>
                    </div>
                </>
            )}

            {modal?.kind === "debt" && (
                <DebtModal debt={modal.debt} onClose={close} />
            )}
            {modal?.kind === "pay" && (
                <PayModal debt={modal.debt} onClose={close} />
            )}
            {modal?.kind === "asset" && (
                <AssetModal asset={modal.asset} onClose={close} />
            )}
        </div>
    );
};
