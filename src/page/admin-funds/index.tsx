"use client";

import { useState } from "react";
import {
    Archive,
    ArrowDownToLine,
    ArrowUpFromLine,
    History,
    Pencil,
    PiggyBank,
    Plus,
    Trash2,
} from "lucide-react";
import {
    crmApi,
    format,
    useCrmAction,
    useFundHistory,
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

/** Пополнение со счёта или возврат на счёт */
const MoveDialog = ({
    fund,
    mode,
    freeCash,
    onClose,
}: {
    fund: Fund;
    mode: "deposit" | "withdraw";
    freeCash: number;
    onClose: () => void;
}) => {
    const [amount, setAmount] = useState("");
    const [movedAt, setMovedAt] = useState(todayMskIso());
    const [note, setNote] = useState("");
    const [showErrors, setShowErrors] = useState(false);
    const deposit = mode === "deposit";
    const save = useCrmAction(crmApi.moveFund, {
        success: deposit ? "Фонд пополнен" : "Деньги вернулись на счёт",
        silentError: true,
        onDone: onClose,
    });
    const kopecks = parseRubles(amount);
    const amountOk =
        kopecks !== null && kopecks > 0 && (deposit || kopecks <= fund.balance);

    return (
        <AdminModal
            isOpen
            title={deposit ? `Пополнить «${fund.name}»` : `Вернуть на счёт`}
            confirmText={deposit ? "Пополнить" : "Вернуть"}
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={() => {
                setShowErrors(true);
                if (!amountOk || !movedAt || kopecks === null) return;
                save.mutate({
                    id: fund.id,
                    amount: deposit ? kopecks : -kopecks,
                    movedAt,
                    note: note.trim(),
                });
            }}
            onClose={onClose}
        >
            <div className="grid grid-cols-2 gap-2 text-[13px]">
                <div className="rounded-[14px] bg-surface-2 px-4 py-3">
                    <span className="text-muted">Свободно на счёте</span>
                    <b className="mt-0.5 block text-[16px] font-semibold tabular-nums">
                        {format.rub(freeCash)}
                    </b>
                </div>
                <div className="rounded-[14px] bg-surface-2 px-4 py-3">
                    <span className="text-muted">В фонде</span>
                    <b className="mt-0.5 block text-[16px] font-semibold tabular-nums">
                        {format.rub(fund.balance)}
                    </b>
                </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="Сумма, ₽">
                    <AdminInput
                        autoFocus
                        inputMode="decimal"
                        placeholder="100 000"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        error={
                            showErrors && !amountOk
                                ? deposit
                                    ? "Сумма больше нуля"
                                    : `Не больше ${format.rub(fund.balance)}`
                                : deposit &&
                                    kopecks !== null &&
                                    kopecks > freeCash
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
        </AdminModal>
    );
};

/** История фонда: пополнения, возвраты и расходы */
const HistoryDialog = ({
    fund,
    canManage,
    onClose,
}: {
    fund: Fund;
    canManage: boolean;
    onClose: () => void;
}) => {
    const { data, isLoading } = useFundHistory(fund.id);
    const { confirm } = useConfirm();
    const remove = useCrmAction(crmApi.deleteFundMove, {
        success: "Запись удалена",
    });

    return (
        <AdminModal
            isOpen
            size="wide"
            title={`История: ${fund.name}`}
            showConfirmButton={false}
            onConfirm={onClose}
            onClose={onClose}
        >
            {isLoading && <AdminLoading />}
            {data && data.items.length === 0 && (
                <p className="text-[14px] text-muted">
                    По фонду ещё не было денег.
                </p>
            )}
            <ul className="grid gap-2">
                {data?.items.map((item) => (
                    <li
                        key={item.key}
                        className="flex items-center gap-3 rounded-[16px] bg-surface-2 px-4 py-3"
                    >
                        <span
                            className={cn(
                                "grid h-9 w-9 shrink-0 place-items-center rounded-full text-white",
                                item.amount > 0 ? "bg-positive" : "bg-ink",
                            )}
                        >
                            {item.amount > 0 ? (
                                <ArrowDownToLine size={16} />
                            ) : (
                                <ArrowUpFromLine size={16} />
                            )}
                        </span>
                        <span className="min-w-0 flex-1">
                            <b className="block truncate text-[14px] font-medium text-ink">
                                {item.title}
                            </b>
                            <small className="block truncate text-xs text-muted">
                                {[
                                    format.day(item.day),
                                    item.subtitle,
                                    item.note,
                                ]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </small>
                        </span>
                        <b
                            className={cn(
                                "text-[15px] font-semibold tabular-nums",
                                item.amount > 0 ? "text-positive" : "text-ink",
                            )}
                        >
                            {item.amount > 0 ? "+" : "−"}
                            {format.rub(Math.abs(item.amount))}
                        </b>
                        {canManage && item.moveId && (
                            <AdminIconButton
                                label="Удалить запись"
                                tone="danger"
                                onClick={() =>
                                    confirm({
                                        title: "Удалить запись?",
                                        description: `${item.title} на ${format.rub(Math.abs(item.amount))}.`,
                                        confirmText: "Удалить",
                                        cancelText: "Назад",
                                        onConfirm: async () => {
                                            await remove
                                                .mutateAsync({
                                                    id: fund.id,
                                                    moveId: item.moveId!,
                                                })
                                                .catch(() => undefined);
                                        },
                                    })
                                }
                            >
                                <Trash2 size={15} />
                            </AdminIconButton>
                        )}
                    </li>
                ))}
            </ul>
            {data && data.items.some((item) => item.expenseId) && (
                <p className="text-xs text-muted">
                    Расходы из фонда меняются и удаляются в разделе «Финансы».
                </p>
            )}
        </AdminModal>
    );
};

type Dialog =
    | { type: "fund"; fund?: Fund }
    | { type: "move"; fund: Fund; mode: "deposit" | "withdraw" }
    | { type: "history"; fund: Fund }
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

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader title="Настройки" />
            <SettingsTabs />

            <AdminPageHeader
                className="mb-0"
                title="Фонды"
                description="Откладываем деньги со счёта под цели: зарплаты, налоги, резерв. Расходы из фонда записываются в «Финансах» → «Операция» → «Расход»"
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
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                        <AdminMetricCard
                            label="Потрачено из фондов"
                            value={format.rub(
                                active.reduce((sum, f) => sum + f.spent, 0),
                            )}
                            hint="За всё время"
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
                                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                                            <PiggyBank size={20} />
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
                                            <p className="line-clamp-2 text-[13px] text-muted">
                                                {fund.archived
                                                    ? "В архиве"
                                                    : fund.description ||
                                                      "Без описания"}
                                            </p>
                                        </div>
                                        {canManage && (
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
                                        )}
                                    </div>

                                    <div className="mt-5">
                                        <span className="text-xs text-muted">
                                            Остаток
                                        </span>
                                        <b className="block text-[30px] leading-tight font-semibold tracking-tight text-ink tabular-nums">
                                            {format.rub(fund.balance)}
                                        </b>
                                        <span className="text-[13px] text-muted tabular-nums">
                                            Пополнено{" "}
                                            {format.rub(fund.deposited)} ·
                                            потрачено {format.rub(fund.spent)}
                                        </span>
                                    </div>

                                    <div className="mt-5 flex flex-wrap gap-2">
                                        {canManage && !fund.archived && (
                                            <>
                                                <AdminButton
                                                    onClick={() =>
                                                        setDialog({
                                                            type: "move",
                                                            fund,
                                                            mode: "deposit",
                                                        })
                                                    }
                                                >
                                                    <ArrowDownToLine
                                                        size={15}
                                                    />{" "}
                                                    Пополнить
                                                </AdminButton>
                                                {fund.balance > 0 && (
                                                    <AdminButton
                                                        variant="secondary"
                                                        onClick={() =>
                                                            setDialog({
                                                                type: "move",
                                                                fund,
                                                                mode: "withdraw",
                                                            })
                                                        }
                                                    >
                                                        На счёт
                                                    </AdminButton>
                                                )}
                                            </>
                                        )}
                                        <div className="ml-auto flex gap-1">
                                            <AdminIconButton
                                                label="История"
                                                onClick={() =>
                                                    setDialog({
                                                        type: "history",
                                                        fund,
                                                    })
                                                }
                                            >
                                                <History size={15} />
                                            </AdminIconButton>
                                            {canManage &&
                                                fund.balance === 0 && (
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
                                                            fund.deposited ||
                                                            fund.spent
                                                                ? archive.mutate(
                                                                      {
                                                                          id: fund.id,
                                                                          name: fund.name,
                                                                          description:
                                                                              fund.description ??
                                                                              "",
                                                                          archived:
                                                                              !fund.archived,
                                                                      },
                                                                  )
                                                                : confirm({
                                                                      title: "Удалить фонд?",
                                                                      description: `«${fund.name}». По нему не было денег.`,
                                                                      confirmText:
                                                                          "Удалить",
                                                                      cancelText:
                                                                          "Назад",
                                                                      onConfirm:
                                                                          async () => {
                                                                              await remove
                                                                                  .mutateAsync(
                                                                                      fund.id,
                                                                                  )
                                                                                  .catch(
                                                                                      () =>
                                                                                          undefined,
                                                                                  );
                                                                          },
                                                                  })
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
                                    </div>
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
            {dialog?.type === "move" && data && (
                <MoveDialog
                    fund={dialog.fund}
                    mode={dialog.mode}
                    freeCash={data.freeCash}
                    onClose={close}
                />
            )}
            {dialog?.type === "history" && (
                <HistoryDialog
                    fund={dialog.fund}
                    canManage={canManage}
                    onClose={close}
                />
            )}
        </div>
    );
};
