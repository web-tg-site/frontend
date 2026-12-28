"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
    CONTRACTS,
    crmApi,
    DEAL_STAGES,
    ExpenseModal,
    format,
    MoneyModal,
    PAY_METHODS,
    payMethodsFor,
    useCrmAction,
    useDeal,
} from "@/entities/crm";
import {
    AdminBadge,
    AdminButton,
    AdminIconButton,
    AdminLoading,
    AdminMetricCard,
    AdminPageHeader,
    AdminSectionCard,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { todayMskIso } from "@/shared/lib/report-period";
import { getErrorMessage, toRublesInput } from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { DealNotFound } from "./deal-not-found";

type Panel = "payment" | "refund" | "expense" | null;

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="flex justify-between gap-6 border-b border-line-soft py-3 text-[15px] last:border-0">
        <span className="text-muted">{label}</span>
        <span className="text-right font-medium">{children}</span>
    </div>
);

const LINK_CLASS = "text-accent hover:underline";

export const DealPage = ({ id }: { id: number }) => {
    const router = useRouter();
    const { confirm } = useConfirm();
    const { data: profile } = useAdminProfile();
    const { data: deal, isLoading } = useDeal(id);
    const [panel, setPanel] = useState<Panel>(null);

    const close = () => setPanel(null);
    const addPayment = useCrmAction(crmApi.addPayment, {
        success: "Записано",
        silentError: true,
        onDone: close,
    });
    const deletePayment = useCrmAction(crmApi.deletePayment, {
        success: "Запись удалена",
    });
    const setPayout = useCrmAction(crmApi.setPayout);
    const markPaid = useCrmAction(crmApi.markPlacementPaid, {
        success: "Отмечено: клиент заплатил",
    });
    const cancelDeal = useCrmAction(crmApi.cancelDeal);
    const deleteDeal = useCrmAction(crmApi.deleteDeal, {
        success: "РК удалена",
        onDone: () => router.replace("/admin/deals"),
    });
    const deleteExpense = useCrmAction(crmApi.deleteExpense, {
        success: "Расход удалён",
    });

    if (isLoading) return <AdminLoading title="Открываем РК..." />;
    if (!deal) return <DealNotFound />;

    const canFinance = profile?.access.includes("finance") ?? false;
    const methods = payMethodsFor(profile?.access, profile?.type === "founder");
    const showMethods = methods.length > 1;
    const stage = DEAL_STAGES[deal.stage];
    const hasMoney =
        deal.payments.length > 0 ||
        deal.expenses.length > 0 ||
        deal.placements.some((item) => item.paidAt);

    const openPanel = (next: Panel) => {
        addPayment.reset();
        setPanel(next);
    };

    const toggleCancelled = () =>
        confirm({
            title: deal.cancelled ? "Вернуть РК в работу?" : "Отменить РК?",
            description: deal.cancelled
                ? "РК снова попадёт в ожидаемые оплаты."
                : "Долг клиента обнулится. Уже записанные оплаты и выплаты останутся в финансах.",
            confirmText: deal.cancelled ? "Вернуть" : "Отменить РК",
            cancelText: "Назад",
            onConfirm: async () => {
                await cancelDeal
                    .mutateAsync({ id, cancelled: !deal.cancelled })
                    .catch(() => undefined);
            },
        });

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                className="mb-1"
                title={deal.name}
                description={
                    <span className="flex flex-wrap items-center gap-2">
                        РК №{deal.id} от {format.moment(deal.createdAt)}
                        {deal.clientId && (
                            <>
                                {" · "}
                                <Link
                                    href={`/admin/clients/${deal.clientId}`}
                                    className={LINK_CLASS}
                                >
                                    {deal.client}
                                </Link>
                            </>
                        )}
                        <AdminBadge tone={stage.tone}>{stage.label}</AdminBadge>
                    </span>
                }
                actions={
                    <>
                        {hasMoney || deal.cancelled ? (
                            <AdminButton
                                variant="secondary"
                                onClick={toggleCancelled}
                            >
                                {deal.cancelled
                                    ? "Вернуть в работу"
                                    : "Отменить РК"}
                            </AdminButton>
                        ) : (
                            <AdminButton
                                variant="secondary"
                                onClick={() =>
                                    confirm({
                                        title: "Удалить РК?",
                                        description: `«${deal.name}» на ${format.rub(deal.total)}. Денег по ней ещё не было.`,
                                        confirmText: "Удалить",
                                        cancelText: "Назад",
                                        onConfirm: async () => {
                                            await deleteDeal
                                                .mutateAsync(id)
                                                .catch(() => undefined);
                                        },
                                    })
                                }
                            >
                                <Trash2 size={15} /> Удалить
                            </AdminButton>
                        )}
                        <AdminButton
                            onClick={() =>
                                router.push(`/admin/deals/${id}/edit`)
                            }
                        >
                            <Pencil size={15} /> Изменить
                        </AdminButton>
                    </>
                }
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <AdminMetricCard
                    label="Клиент платит"
                    value={format.rub(deal.total)}
                    hint={CONTRACTS[deal.contract]}
                />
                <AdminMetricCard
                    label="Получено"
                    value={format.rub(deal.received)}
                    hint={
                        deal.clientDebt
                            ? `Ждём ещё ${format.rub(deal.clientDebt)}`
                            : "Клиент ничего не должен"
                    }
                    hintTone={deal.clientDebt ? "warning" : "neutral"}
                />
                <AdminMetricCard
                    label="Каналам"
                    value={format.rub(deal.cost)}
                    hint={
                        deal.channelDebt
                            ? `К выплате сейчас ${format.rub(deal.channelDebt)}`
                            : `Выплачено ${format.rub(deal.paidOut)}`
                    }
                    hintTone={deal.channelDebt ? "warning" : "neutral"}
                />
                <AdminMetricCard
                    emphasis
                    label="Маржа"
                    value={format.rub(deal.margin)}
                    hint="Если клиент заплатит полностью"
                />
            </div>

            <AdminSectionCard
                title="Размещения"
                description="«Оплачено» — клиент заплатил за размещение, «Выплачено» — мы рассчитались с админом"
            >
                {deal.placements.length === 0 ? (
                    <p className="text-[13px] text-muted">
                        Каналы не добавлены. Нажмите «Изменить», чтобы добавить.
                    </p>
                ) : (
                    <div className="custom-scrollbar overflow-x-auto">
                        <table className="w-full min-w-[880px] text-left text-[13px] tabular-nums">
                            <thead className="text-xs text-muted">
                                <tr className="border-b border-line">
                                    <th className="py-2 pr-4 font-medium">
                                        Канал
                                    </th>
                                    <th className="py-2 pr-4 font-medium">
                                        Выход
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Клиент
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Каналу
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Клиент оплатил
                                    </th>
                                    <th className="py-2 text-right font-medium">
                                        Выплата
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {deal.placements.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-b border-line-soft last:border-0"
                                    >
                                        <td className="py-3 pr-4">
                                            <b className="block text-[15px] font-medium">
                                                {item.channelName}
                                            </b>
                                            <small className="text-xs text-muted">
                                                {[
                                                    item.format,
                                                    item.erid &&
                                                        `erid ${item.erid}`,
                                                    item.commissionPercent !==
                                                        null &&
                                                        `наши ${format.percent(item.commissionPercent)}`,
                                                    item.seller &&
                                                        `продал ${item.seller.name}`,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </small>
                                            {item.terms && (
                                                <small className="block text-xs text-muted whitespace-pre-wrap">
                                                    {item.terms}
                                                </small>
                                            )}
                                        </td>
                                        <td className="py-3 pr-4 text-muted">
                                            {item.publishAt
                                                ? format.day(item.publishAt)
                                                : "Не назначен"}
                                        </td>
                                        <td className="py-3 pr-4 text-right font-medium">
                                            {format.rub(item.clientPrice)}
                                        </td>
                                        <td className="py-3 pr-4 text-right font-medium">
                                            {item.ownChannel
                                                ? "—"
                                                : format.rub(item.cost)}
                                        </td>
                                        <td className="py-3 pr-4">
                                            <div className="flex items-center justify-end gap-2">
                                                {showMethods && (
                                                    <AdminBadge tone="muted">
                                                        {
                                                            PAY_METHODS[
                                                                item.payMethod
                                                            ]
                                                        }
                                                    </AdminBadge>
                                                )}
                                                {item.received >=
                                                    item.clientPrice &&
                                                item.clientPrice > 0 ? (
                                                    <AdminBadge tone="positive">
                                                        Оплачено
                                                    </AdminBadge>
                                                ) : (
                                                    <>
                                                        <AdminBadge tone="warning">
                                                            Долг{" "}
                                                            {format.rub(
                                                                item.clientPrice -
                                                                    item.received,
                                                            )}
                                                        </AdminBadge>
                                                        <AdminButton
                                                            variant="secondary"
                                                            className="min-h-8 px-3 py-1 text-xs"
                                                            disabled={
                                                                markPaid.isPending ||
                                                                deal.cancelled
                                                            }
                                                            onClick={() =>
                                                                markPaid.mutate(
                                                                    {
                                                                        dealId: id,
                                                                        id: item.id,
                                                                        paidAt: todayMskIso(),
                                                                    },
                                                                )
                                                            }
                                                        >
                                                            Оплачено
                                                        </AdminButton>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                {item.ownChannel ? (
                                                    <AdminBadge tone="muted">
                                                        Наш канал
                                                    </AdminBadge>
                                                ) : (
                                                    <>
                                                        {item.paidAt && (
                                                            <AdminBadge tone="positive">
                                                                {format.day(
                                                                    item.paidAt,
                                                                )}
                                                            </AdminBadge>
                                                        )}
                                                        <AdminButton
                                                            variant="secondary"
                                                            className="min-h-8 px-3 py-1 text-xs"
                                                            disabled={
                                                                setPayout.isPending
                                                            }
                                                            onClick={() =>
                                                                setPayout.mutate(
                                                                    {
                                                                        dealId: id,
                                                                        id: item.id,
                                                                        paidAt: item.paidAt
                                                                            ? null
                                                                            : todayMskIso(),
                                                                    },
                                                                )
                                                            }
                                                        >
                                                            {item.paidAt
                                                                ? "Снять"
                                                                : "Выплачено"}
                                                        </AdminButton>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </AdminSectionCard>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <AdminSectionCard
                    title="Оплаты клиента"
                    actions={
                        <>
                            {deal.received > 0 && (
                                <AdminButton
                                    variant="secondary"
                                    onClick={() => openPanel("refund")}
                                >
                                    Возврат
                                </AdminButton>
                            )}
                            <AdminButton
                                variant="secondary"
                                onClick={() => openPanel("payment")}
                            >
                                <Plus size={16} /> Оплата
                            </AdminButton>
                        </>
                    }
                >
                    {deal.payments.length === 0 && (
                        <p className="text-[13px] text-muted">
                            Оплат ещё не было.
                        </p>
                    )}
                    {deal.payments.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center gap-4 border-b border-line-soft py-3 text-[15px] tabular-nums last:border-0"
                        >
                            <span className="min-w-0 flex-1">
                                {item.amount < 0 ? "Возврат" : "Оплата"}{" "}
                                {format.day(item.paidAt)}
                                {showMethods &&
                                    ` · ${PAY_METHODS[item.method]}`}
                                {item.note && (
                                    <small className="block truncate text-xs text-muted">
                                        {item.note}
                                    </small>
                                )}
                            </span>
                            <b className="font-semibold">
                                {format.rub(item.amount)}
                            </b>
                            <AdminIconButton
                                label="Удалить запись"
                                tone="danger"
                                onClick={() =>
                                    confirm({
                                        title: "Удалить запись об оплате?",
                                        description: `${format.rub(item.amount)} от ${format.day(item.paidAt)}. Финансы пересчитаются.`,
                                        confirmText: "Удалить",
                                        cancelText: "Назад",
                                        onConfirm: async () => {
                                            await deletePayment
                                                .mutateAsync({
                                                    dealId: id,
                                                    id: item.id,
                                                })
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

                <AdminSectionCard title="Подробности">
                    <Row label="Менеджер">
                        {deal.manager?.name ?? "Не назначен"}
                    </Row>
                    <Row label="Откуда клиент">
                        {deal.sourceLabel ?? "Неизвестно"}
                    </Row>
                    <Row label="Рекламный сбор">
                        {deal.levyApplies ? "Платим" : "Не платим"}
                    </Row>
                    {deal.leadId && (
                        <Row label="Заявка">
                            <Link
                                href={`/admin/leads?id=${deal.leadId}`}
                                className={LINK_CLASS}
                            >
                                №{deal.leadId}
                            </Link>
                        </Row>
                    )}
                    {deal.selectionId && (
                        <Row label="Подборка">
                            <Link
                                href={`/admin/personal-selection/edit/${deal.selectionId}`}
                                className={LINK_CLASS}
                            >
                                Открыть
                            </Link>
                        </Row>
                    )}
                    {deal.note && (
                        <p className="mt-3 rounded-xl bg-surface-2 px-4 py-3 text-[15px] whitespace-pre-wrap">
                            {deal.note}
                        </p>
                    )}
                </AdminSectionCard>
            </div>

            {(canFinance || deal.expenses.length > 0) && (
                <AdminSectionCard
                    title="Другие расходы РК"
                    description="Креативы, подрядчики и всё, что относится только к этому клиенту"
                    actions={
                        canFinance && (
                            <AdminButton
                                variant="secondary"
                                onClick={() => openPanel("expense")}
                            >
                                <Plus size={16} /> Расход
                            </AdminButton>
                        )
                    }
                >
                    {deal.expenses.length === 0 && (
                        <p className="text-[13px] text-muted">
                            Других расходов нет.
                        </p>
                    )}
                    {deal.expenses.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center gap-4 border-b border-line-soft py-3 text-[15px] tabular-nums last:border-0"
                        >
                            <span className="min-w-0 flex-1">
                                {item.title}
                                <small className="block text-xs text-muted">
                                    {item.category}, {format.day(item.spentAt)}
                                </small>
                            </span>
                            <b className="font-semibold">
                                {format.rub(item.amount)}
                            </b>
                            {canFinance && (
                                <AdminIconButton
                                    label="Удалить расход"
                                    tone="danger"
                                    onClick={() =>
                                        confirm({
                                            title: "Удалить расход?",
                                            description: `«${item.title}» на ${format.rub(item.amount)}`,
                                            confirmText: "Удалить",
                                            cancelText: "Назад",
                                            onConfirm: async () => {
                                                await deleteExpense
                                                    .mutateAsync(item.id)
                                                    .catch(() => undefined);
                                            },
                                        })
                                    }
                                >
                                    <Trash2 size={15} />
                                </AdminIconButton>
                            )}
                        </div>
                    ))}
                </AdminSectionCard>
            )}

            {panel === "expense" && (
                <ExpenseModal dealId={id} onClose={close} />
            )}
            {(panel === "payment" || panel === "refund") && (
                <MoneyModal
                    key={panel}
                    title={
                        panel === "refund"
                            ? "Возврат клиенту"
                            : "Оплата клиента"
                    }
                    hint={
                        panel === "refund"
                            ? `Получено от клиента: ${format.rub(deal.received)}`
                            : undefined
                    }
                    defaultAmount={
                        panel === "payment" && deal.clientDebt
                            ? toRublesInput(deal.clientDebt)
                            : ""
                    }
                    confirmText={
                        panel === "refund" ? "Записать возврат" : "Записать"
                    }
                    methods={methods}
                    loading={addPayment.isPending}
                    error={getErrorMessage(addPayment.error)}
                    onClose={close}
                    onSubmit={({ amount, ...rest }) =>
                        addPayment.mutate({
                            dealId: id,
                            amount: panel === "refund" ? -amount : amount,
                            ...rest,
                        })
                    }
                />
            )}
        </div>
    );
};
