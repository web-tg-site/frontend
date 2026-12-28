"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    Archive,
    ArrowDownToLine,
    ArrowUpRight,
    Pencil,
    Plus,
    Trash2,
} from "lucide-react";
import {
    crmApi,
    format,
    FUND_ICONS,
    FundIcon,
    useCrmAction,
    useExpenseForm,
    useFunds,
    type Fund,
} from "@/entities/crm";
import {
    AdminButton,
    AdminEmptyState,
    AdminField,
    AdminIconButton,
    AdminInput,
    AdminLoading,
    AdminMetricCard,
    AdminModal,
    AdminPageHeader,
    AdminTextarea,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { todayMskIso } from "@/shared/lib/report-period";
import { cn, getErrorMessage, parseRubles } from "@/shared/utils";
import { SettingsTabs } from "@/widgets/settings-tabs";

/** Создание и правка фонда */
const FundDialog = ({
    fund,
    canOffbook,
    onClose,
}: {
    fund?: Fund;
    canOffbook: boolean;
    onClose: () => void;
}) => {
    const [name, setName] = useState(fund?.name ?? "");
    const [offbook, setOffbook] = useState(false);
    const [icon, setIcon] = useState(fund?.icon ?? FUND_ICONS[0].key);
    const [description, setDescription] = useState(fund?.description ?? "");
    const [showErrors, setShowErrors] = useState(false);
    const save = useCrmAction(crmApi.saveFund, {
        success: fund ? "Фонд сохранён" : "Фонд создан",
        silentError: true,
        onDone: onClose,
    });

    return (
        <AdminModal
            isOpen
            title={fund ? fund.name : "Новый фонд"}
            confirmText={fund ? "Сохранить" : "Создать фонд"}
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={() => {
                setShowErrors(true);
                if (!name.trim()) return;
                save.mutate({
                    id: fund?.id,
                    name: name.trim(),
                    description: description.trim(),
                    icon,
                    ...(!fund && { offbook }),
                });
            }}
            onClose={onClose}
        >
            <AdminField label="Название">
                <AdminInput
                    autoFocus
                    placeholder="Например, зарплатный фонд"
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    error={
                        showErrors && !name.trim()
                            ? "Укажите название"
                            : undefined
                    }
                />
            </AdminField>
            <AdminField label="Иконка" as="div">
                <div className="grid grid-cols-6 gap-2 sm:grid-cols-9">
                    {FUND_ICONS.map((item) => {
                        const Icon = item.icon;
                        const active = icon === item.key;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                title={item.label}
                                aria-label={item.label}
                                aria-pressed={active}
                                onClick={() => setIcon(item.key)}
                                className={cn(
                                    "grid aspect-square cursor-pointer place-items-center rounded-[14px] transition-colors",
                                    active
                                        ? "bg-accent text-white"
                                        : "bg-surface-2 text-muted hover:text-ink",
                                )}
                            >
                                <Icon size={18} />
                            </button>
                        );
                    })}
                </div>
            </AdminField>
            {!fund && canOffbook && (
                <AdminField
                    label="Из каких денег"
                    as="div"
                    hint={
                        offbook
                            ? "Фонд, его пополнения и расходы видят только те, кому открыты карта и USDT. Бухгалтеры его не увидят"
                            : "Фонд видят все, кто работает с фондами, в том числе бухгалтеры"
                    }
                >
                    <div className="flex w-fit gap-1 rounded-full bg-surface-2 p-1">
                        {[
                            { value: false, label: "Деньги ИП" },
                            { value: true, label: "Карта и USDT" },
                        ].map((item) => (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => setOffbook(item.value)}
                                className={cn(
                                    "cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors",
                                    offbook === item.value
                                        ? "bg-ink text-card"
                                        : "text-muted hover:text-ink",
                                )}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </AdminField>
            )}
            <AdminField label="Для чего, необязательно">
                <AdminTextarea
                    rows={3}
                    maxLength={500}
                    placeholder="Например: копим в течение месяца, из него платим зарплаты"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};

type FundAction = "deposit" | "expense";

/** Пополнение фонда со счёта */
const useDepositForm = (fund: Fund, freeCash: number, onDone: () => void) => {
    const [amount, setAmount] = useState("");
    const [movedAt, setMovedAt] = useState(todayMskIso());
    const [note, setNote] = useState("");
    const [showErrors, setShowErrors] = useState(false);
    const save = useCrmAction(crmApi.moveFund, {
        success: "Фонд пополнен",
        silentError: true,
        onDone,
    });
    const kopecks = parseRubles(amount);
    const amountOk = kopecks !== null && kopecks > 0;

    const submit = () => {
        setShowErrors(true);
        if (!amountOk || !movedAt || kopecks === null) return;
        save.mutate({
            id: fund.id,
            amount: kopecks,
            movedAt,
            note: note.trim(),
        });
    };

    const body = (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <AdminField
                    label="Сумма, ₽"
                    hint={`Свободно на счёте ${format.rub(freeCash)}`}
                >
                    <AdminInput
                        autoFocus
                        inputMode="decimal"
                        placeholder="100 000"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        error={
                            showErrors && !amountOk
                                ? "Сумма больше нуля"
                                : kopecks !== null && kopecks > freeCash
                                  ? "Больше, чем свободно на счёте по данным CRM"
                                  : undefined
                        }
                    />
                </AdminField>
                <AdminField label="Дата">
                    <AdminInput
                        type="date"
                        max={todayMskIso()}
                        value={movedAt}
                        onChange={(event) => setMovedAt(event.target.value)}
                    />
                </AdminField>
            </div>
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

/** Окно фонда: вкладки «Пополнить» и «Расход» */
const FundActionDialog = ({
    fund,
    initial,
    freeCash,
    onClose,
}: {
    fund: Fund;
    initial: FundAction;
    freeCash: number;
    onClose: () => void;
}) => {
    const [action, setAction] = useState<FundAction>(initial);
    const deposit = useDepositForm(fund, freeCash, onClose);
    const expense = useExpenseForm({ fixedFundId: fund.id, onDone: onClose });
    const form = action === "deposit" ? deposit : expense;

    return (
        <AdminModal
            isOpen
            title={fund.name}
            confirmText={action === "deposit" ? "Пополнить" : "Записать расход"}
            error={form.error}
            loading={form.pending}
            onConfirm={form.submit}
            onClose={onClose}
        >
            <div className="flex items-center justify-between gap-3 rounded-[18px] bg-surface-2 px-4 py-3">
                <span className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft text-accent">
                        <FundIcon icon={fund.icon} size={18} />
                    </span>
                    <span className="text-[13px] text-muted">В фонде</span>
                </span>
                <b className="text-[20px] font-semibold tabular-nums">
                    {format.rub(fund.balance)}
                </b>
            </div>
            <div
                className="grid grid-cols-2 gap-1 rounded-full bg-surface-2 p-1"
                role="tablist"
            >
                {(
                    [
                        {
                            value: "deposit",
                            label: "Пополнить",
                            icon: ArrowDownToLine,
                        },
                        {
                            value: "expense",
                            label: "Расход",
                            icon: ArrowUpRight,
                        },
                    ] as const
                ).map((tab) => {
                    const Icon = tab.icon;
                    const active = action === tab.value;
                    return (
                        <button
                            key={tab.value}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setAction(tab.value)}
                            className={cn(
                                "flex cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition-colors",
                                active
                                    ? "bg-card text-ink shadow-card"
                                    : "text-muted hover:text-ink",
                            )}
                        >
                            <Icon size={15} /> {tab.label}
                        </button>
                    );
                })}
            </div>
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={action}
                    initial={{ opacity: 0, x: action === "deposit" ? -12 : 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: action === "deposit" ? 12 : -12 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-3"
                >
                    {form.body}
                </motion.div>
            </AnimatePresence>
        </AdminModal>
    );
};

type Dialog =
    | { type: "fund"; fund?: Fund }
    | { type: "action"; fund: Fund; action: FundAction }
    | null;

export const AdminFunds = () => {
    const { data, isLoading } = useFunds();
    const { confirm } = useConfirm();
    const [dialog, setDialog] = useState<Dialog>(null);
    const [showArchived, setShowArchived] = useState(false);
    const archive = useCrmAction(crmApi.saveFund, {
        success: "Готово",
    });
    const remove = useCrmAction(crmApi.deleteFund, {
        success: "Фонд удалён",
    });

    const close = () => setDialog(null);
    const canManage = data?.canManage ?? false;
    const active = (data?.funds ?? []).filter((fund) => !fund.archived);
    const archived = (data?.funds ?? []).filter((fund) => fund.archived);
    const inFunds = active.reduce((sum, fund) => sum + fund.balance, 0);
    const shown = showArchived ? [...active, ...archived] : active;

    const archiveOrDelete = (fund: Fund) => {
        const used = fund.deposited || fund.spent;
        if (used) {
            archive.mutate({
                id: fund.id,
                name: fund.name,
                description: fund.description ?? "",
                archived: !fund.archived,
            });
            return;
        }
        confirm({
            title: "Удалить фонд?",
            description: `«${fund.name}». По нему не было денег.`,
            confirmText: "Удалить",
            cancelText: "Назад",
            onConfirm: async () => {
                await remove.mutateAsync(fund.id).catch(() => undefined);
            },
        });
    };

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader title="Настройки" />
            <SettingsTabs />

            <AdminPageHeader
                className="mb-0"
                title="Фонды"
                description="Откладываем деньги со счёта под цели: зарплаты, налоги, резерв. Пополнить фонд или записать расход можно прямо из карточки"
                actions={
                    canManage && (
                        <AdminButton
                            onClick={() => setDialog({ type: "fund" })}
                        >
                            <Plus size={16} /> Фонд
                        </AdminButton>
                    )
                }
            />

            {isLoading || !data ? (
                <AdminLoading />
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <AdminMetricCard
                            emphasis
                            label="Свободно на счёте"
                            value={format.rub(data.freeCash)}
                            hint="Можно разложить по фондам"
                        />
                        <AdminMetricCard
                            label="Всего в фондах"
                            value={format.rub(inFunds)}
                            hint={`Фондов: ${active.length}`}
                        />
                    </div>

                    {active.length === 0 && !showArchived ? (
                        <AdminEmptyState
                            title="Фондов пока нет"
                            description="Создайте первый, например «Зарплатный фонд», и пополняйте его со счёта в течение месяца"
                            action={
                                canManage && (
                                    <AdminButton
                                        onClick={() =>
                                            setDialog({ type: "fund" })
                                        }
                                    >
                                        <Plus size={16} /> Создать фонд
                                    </AdminButton>
                                )
                            }
                        />
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {shown.map((fund) => (
                                <article
                                    key={fund.id}
                                    className={cn(
                                        "flex flex-col rounded-card bg-card p-6 shadow-card",
                                        fund.archived && "opacity-60",
                                    )}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[16px] bg-accent-soft text-accent">
                                            <FundIcon
                                                icon={fund.icon}
                                                size={22}
                                            />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="flex items-center gap-2 text-[17px] font-semibold text-ink">
                                                <span className="truncate">
                                                    {fund.name}
                                                </span>
                                                {fund.offbook && (
                                                    <span className="shrink-0 rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-medium text-warning">
                                                        Карта и USDT
                                                    </span>
                                                )}
                                            </h3>
                                            <p className="line-clamp-1 text-[13px] text-muted">
                                                {fund.archived
                                                    ? "В архиве"
                                                    : fund.description ||
                                                      "Без описания"}
                                            </p>
                                        </div>
                                        {canManage && (
                                            <div className="flex gap-1">
                                                <AdminIconButton
                                                    label="Изменить"
                                                    onClick={() =>
                                                        setDialog({
                                                            type: "fund",
                                                            fund,
                                                        })
                                                    }
                                                >
                                                    <Pencil size={15} />
                                                </AdminIconButton>
                                                {fund.balance === 0 && (
                                                    <AdminIconButton
                                                        label={
                                                            fund.deposited ||
                                                            fund.spent
                                                                ? fund.archived
                                                                    ? "Вернуть из архива"
                                                                    : "В архив"
                                                                : "Удалить фонд"
                                                        }
                                                        tone="danger"
                                                        onClick={() =>
                                                            archiveOrDelete(
                                                                fund,
                                                            )
                                                        }
                                                    >
                                                        {fund.deposited ||
                                                        fund.spent ? (
                                                            <Archive
                                                                size={15}
                                                            />
                                                        ) : (
                                                            <Trash2 size={15} />
                                                        )}
                                                    </AdminIconButton>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <b className="mt-6 block text-[34px] leading-tight font-semibold tracking-tight text-ink tabular-nums">
                                        {format.rub(fund.balance)}
                                    </b>

                                    {canManage && !fund.archived && (
                                        <div className="mt-5 grid grid-cols-2 gap-2">
                                            <AdminButton
                                                onClick={() =>
                                                    setDialog({
                                                        type: "action",
                                                        fund,
                                                        action: "deposit",
                                                    })
                                                }
                                            >
                                                <ArrowDownToLine size={15} />{" "}
                                                Пополнить
                                            </AdminButton>
                                            <AdminButton
                                                variant="secondary"
                                                onClick={() =>
                                                    setDialog({
                                                        type: "action",
                                                        fund,
                                                        action: "expense",
                                                    })
                                                }
                                            >
                                                <ArrowUpRight size={15} />{" "}
                                                Расход
                                            </AdminButton>
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}

                    {archived.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setShowArchived((v) => !v)}
                            className="cursor-pointer justify-self-start text-[13px] text-muted hover:text-ink"
                        >
                            {showArchived
                                ? "Скрыть архив"
                                : `Показать архив (${archived.length})`}
                        </button>
                    )}
                </>
            )}

            {dialog?.type === "fund" && (
                <FundDialog
                    fund={dialog.fund}
                    canOffbook={data?.canOffbook ?? false}
                    onClose={close}
                />
            )}
            {dialog?.type === "action" && data && (
                <FundActionDialog
                    fund={dialog.fund}
                    initial={dialog.action}
                    freeCash={data.freeCash}
                    onClose={close}
                />
            )}
        </div>
    );
};
