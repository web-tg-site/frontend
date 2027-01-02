"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Building2, Check, Clock, Pencil, Plus, Trash2 } from "lucide-react";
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
    type Placement,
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
import { cn, getErrorMessage, toRublesInput } from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { DealDialog } from "./deal-dialog";
import { DealNotFound } from "./deal-not-found";
import { PayoutModal } from "./payout-modal";
import { PlacementDialog } from "./placement-dialog";

type Panel =
    | "payment"
    | "refund"
    | "expense"
    | "deal"
    | { placement: Placement | null; number: number }
    | null;

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="flex justify-between gap-6 border-b border-line-soft py-3 text-[15px] last:border-0">
        <span className="text-muted">{label}</span>
        <span className="text-right font-medium">{children}</span>
    </div>
);

const LINK_CLASS = "text-accent hover:underline";

const Money = ({
    label,
    accent = false,
    children,
}: {
    label: string;
    accent?: boolean;
    children: ReactNode;
}) => (
    <div className="rounded-[14px] bg-surface-2 px-4 py-3">
        <dt className="text-xs text-muted">{label}</dt>
        <dd
            className={cn(
                "mt-0.5 text-[16px] font-semibold tabular-nums",
                accent ? "text-accent" : "text-ink",
            )}
        >
            {children}
        </dd>
    </div>
);

/** Строка статуса денег: зелёная галочка или жёлтый кружок, справа действие */
const StatusLine = ({
    done,
    title,
    action,
}: {
    done: boolean;
    title: string;
    action?: ReactNode;
}) => (
    <div
        className={cn(
            "flex min-h-[52px] items-center gap-3 rounded-[14px] px-4 py-2",
            done ? "bg-positive-soft" : "bg-warning-soft",
        )}
    >
        <span
            className={cn(
                "grid h-6 w-6 shrink-0 place-items-center rounded-full text-white",
                done ? "bg-positive" : "bg-warning",
            )}
        >
            {done ? <Check size={14} /> : <Clock size={13} />}
        </span>
        <span className="min-w-0 flex-1 text-[13px] font-medium text-ink">
            {title}
        </span>
        {action}
    </div>
);

/** Сколько из суммы уже прошло: полоса с подписью */
const Progress = ({
    label,
    done,
    total,
}: {
    label: string;
    done: number;
    total: number;
}) => {
    const share = total > 0 ? Math.min(100, (done / total) * 100) : 0;
    return (
        <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-3 text-[13px]">
                <span className="text-muted">{label}</span>
                <span className="font-medium text-ink tabular-nums">
                    {format.rub(done)} из {format.rub(total)}
                </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                <div
                    className={cn(
                        "h-full rounded-full transition-all duration-500",
                        share >= 100 ? "bg-positive" : "bg-accent",
                    )}
                    style={{ width: `${share}%` }}
                />
            </div>
        </div>
    );
};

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
    const [payoutFor, setPayoutFor] = useState<Placement | null>(null);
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
    const deletePlacement = useCrmAction(crmApi.deletePlacement, {
        success: "Размещение удалено",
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

    const placementsTotal = deal.placements.reduce(
        (sum, item) => sum + item.clientPrice,
        0,
    );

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
                                    className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-[13px] font-medium text-ink shadow-card transition hover:text-accent"
                                >
                                    <Building2 size={14} />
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
                        <AdminButton onClick={() => setPanel("deal")}>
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
                    value={format.share(deal.margin, deal.total)}
                    hint={`${format.rub(deal.margin)}, если клиент заплатит полностью`}
                />
            </div>

            {deal.placements.length > 0 && (
                <div className="flex flex-col gap-5 rounded-card bg-card px-6 py-5 shadow-card md:flex-row md:gap-10">
                    <Progress
                        label="Клиент оплатил"
                        done={deal.received}
                        total={deal.total}
                    />
                    <Progress
                        label="Выплачено админам"
                        done={deal.paidOut}
                        total={deal.cost}
                    />
                </div>
            )}

            <AdminSectionCard
                title={`Размещения · ${deal.placements.length}`}
                description={
                    deal.amount !== null
                        ? `По размещениям ${format.rub(placementsTotal)} из суммы РК ${format.rub(deal.amount)}${placementsTotal === deal.amount ? "" : `: ${placementsTotal < deal.amount ? "не распределено" : "больше суммы РК на"} ${format.rub(Math.abs(deal.amount - placementsTotal))}`}`
                        : "Каждый канал отдельной карточкой: посты по датам, сколько платит клиент и сколько отдаём админу"
                }
                actions={
                    !deal.cancelled && (
                        <AdminButton
                            onClick={() =>
                                setPanel({
                                    placement: null,
                                    number: deal.placements.length + 1,
                                })
                            }
                        >
                            <Plus size={15} /> Размещение
                        </AdminButton>
                    )
                }
            >
                {deal.placements.length === 0 ? (
                    <button
                        type="button"
                        onClick={() => setPanel({ placement: null, number: 1 })}
                        className="flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-[20px] border-2 border-dashed border-line py-8 text-muted transition duration-200 hover:border-accent hover:bg-accent-soft hover:text-accent"
                    >
                        <span className="flex items-center gap-2 text-[15px] font-semibold">
                            <Plus size={18} /> Добавить первое размещение
                        </span>
                        <span className="text-[13px]">
                            Канал, посты по датам и цена. Каналы добавляются по
                            одному
                        </span>
                    </button>
                ) : (
                    <ul className="grid gap-3">
                        {deal.placements.map((item, index) => {
                            const clientPaid =
                                item.clientPrice > 0 &&
                                item.received >= item.clientPrice;
                            const ours = item.ownChannel
                                ? item.clientPrice
                                : item.clientPrice - item.cost;
                            return (
                                <li
                                    key={item.id}
                                    className="rounded-[20px] border border-line p-5"
                                >
                                    <div className="flex flex-wrap items-start gap-3">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-semibold text-on-ink">
                                            {index + 1}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <b className="block truncate text-[16px] font-semibold text-ink">
                                                {item.channelName}
                                            </b>
                                            <small className="text-xs text-muted">
                                                {[
                                                    item.format,
                                                    item.posts.length > 1
                                                        ? `постов: ${item.posts.length}`
                                                        : item.publishAt
                                                          ? `выход ${format.day(item.publishAt)}`
                                                          : "дата выхода не назначена",
                                                    item.seller &&
                                                        `продал ${item.seller.name}`,
                                                    item.erid &&
                                                        `erid ${item.erid}`,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </small>
                                        </div>
                                        {showMethods && (
                                            <AdminBadge tone="muted">
                                                {PAY_METHODS[item.payMethod]}
                                            </AdminBadge>
                                        )}
                                        <div className="flex gap-1">
                                            <AdminIconButton
                                                label="Изменить размещение"
                                                onClick={() =>
                                                    setPanel({
                                                        placement: item,
                                                        number: index + 1,
                                                    })
                                                }
                                            >
                                                <Pencil size={15} />
                                            </AdminIconButton>
                                            <AdminIconButton
                                                label={
                                                    item.paidAt
                                                        ? "Каналу уже выплачено: сначала снимите отметку"
                                                        : item.received
                                                          ? "За размещение уже есть оплата клиента"
                                                          : "Удалить размещение"
                                                }
                                                tone="danger"
                                                disabled={Boolean(
                                                    item.paidAt ||
                                                    item.received,
                                                )}
                                                onClick={() =>
                                                    confirm({
                                                        title: "Удалить размещение?",
                                                        description: `«${item.channelName}», ${format.rub(item.clientPrice)}`,
                                                        confirmText: "Удалить",
                                                        cancelText: "Назад",
                                                        onConfirm: async () => {
                                                            await deletePlacement
                                                                .mutateAsync({
                                                                    dealId: id,
                                                                    id: item.id,
                                                                })
                                                                .catch(
                                                                    () =>
                                                                        undefined,
                                                                );
                                                        },
                                                    })
                                                }
                                            >
                                                <Trash2 size={15} />
                                            </AdminIconButton>
                                        </div>
                                    </div>

                                    {item.posts.length > 0 && (
                                        <ul className="mt-4 flex flex-wrap gap-2">
                                            {item.posts.map(
                                                (post, postIndex) => {
                                                    const past =
                                                        post.publishAt !==
                                                            null &&
                                                        post.publishAt <=
                                                            todayMskIso();
                                                    return (
                                                        <li
                                                            key={
                                                                post.id ??
                                                                postIndex
                                                            }
                                                            className={cn(
                                                                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium",
                                                                past
                                                                    ? "bg-positive-soft text-positive"
                                                                    : "bg-surface-2 text-ink",
                                                            )}
                                                        >
                                                            {past ? (
                                                                <Check
                                                                    size={13}
                                                                />
                                                            ) : (
                                                                <Clock
                                                                    size={13}
                                                                />
                                                            )}
                                                            Пост {postIndex + 1}{" "}
                                                            ·{" "}
                                                            {post.publishAt
                                                                ? format.day(
                                                                      post.publishAt,
                                                                  ) +
                                                                  (post.publishTime
                                                                      ? `, ${post.publishTime}`
                                                                      : "")
                                                                : "дата не назначена"}
                                                        </li>
                                                    );
                                                },
                                            )}
                                        </ul>
                                    )}

                                    <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                        <Money label="Клиент платит">
                                            {format.rub(item.clientPrice)}
                                            {item.payMethod === "usdt" &&
                                                item.usdtRate && (
                                                    <small className="block text-xs font-medium text-muted">
                                                        {format.usd(
                                                            Math.round(
                                                                item.clientPrice /
                                                                    item.usdtRate,
                                                            ),
                                                        )}{" "}
                                                        по{" "}
                                                        {format.rate(
                                                            item.usdtRate,
                                                        )}
                                                    </small>
                                                )}
                                        </Money>
                                        <Money label="Админу">
                                            {item.ownChannel
                                                ? "Наш канал"
                                                : format.rub(item.cost)}
                                        </Money>
                                        <Money label="Нам" accent>
                                            {format.rub(ours)}
                                        </Money>
                                        <Money label="Наш %">
                                            {item.ownChannel
                                                ? "100 %"
                                                : format.percent(
                                                      item.commissionPercent ??
                                                          (item.clientPrice > 0
                                                              ? Math.round(
                                                                    (ours /
                                                                        item.clientPrice) *
                                                                        1000,
                                                                ) / 10
                                                              : null),
                                                  )}
                                        </Money>
                                    </dl>

                                    {item.terms && (
                                        <p className="mt-3 rounded-[14px] bg-surface-2 px-4 py-3 text-[13px] whitespace-pre-wrap text-ink">
                                            <span className="text-muted">
                                                Условия:{" "}
                                            </span>
                                            {item.terms}
                                        </p>
                                    )}

                                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                                        <StatusLine
                                            done={clientPaid}
                                            title={
                                                clientPaid
                                                    ? "Клиент оплатил"
                                                    : `Клиент должен ${format.rub(item.clientPrice - item.received)}`
                                            }
                                            action={
                                                clientPaid ? undefined : (
                                                    <AdminButton
                                                        className="min-h-9 px-4 py-1.5 text-[13px]"
                                                        disabled={
                                                            markPaid.isPending ||
                                                            deal.cancelled
                                                        }
                                                        onClick={() =>
                                                            markPaid.mutate({
                                                                dealId: id,
                                                                id: item.id,
                                                                paidAt: todayMskIso(),
                                                            })
                                                        }
                                                    >
                                                        Оплачено
                                                    </AdminButton>
                                                )
                                            }
                                        />
                                        {item.ownChannel ? (
                                            <StatusLine
                                                done
                                                title="Наш канал: платить некому"
                                            />
                                        ) : (
                                            <StatusLine
                                                done={Boolean(item.paidAt)}
                                                title={
                                                    item.paidAt
                                                        ? `Админу выплачено ${format.day(item.paidAt)}${item.payee ? `: ${item.payee.entity?.name ?? item.payee.owner.name}` : ", получатель не указан"}`
                                                        : `Админу к выплате ${format.rub(item.cost)}`
                                                }
                                                action={
                                                    item.paidAt ? (
                                                        <span className="flex flex-none gap-1">
                                                            <AdminIconButton
                                                                label="Изменить получателя или дату"
                                                                onClick={() =>
                                                                    setPayoutFor(
                                                                        item,
                                                                    )
                                                                }
                                                            >
                                                                <Pencil
                                                                    size={15}
                                                                />
                                                            </AdminIconButton>
                                                            <AdminButton
                                                                variant="secondary"
                                                                className="min-h-9 px-4 py-1.5 text-[13px]"
                                                                disabled={
                                                                    setPayout.isPending
                                                                }
                                                                onClick={() =>
                                                                    setPayout.mutate(
                                                                        {
                                                                            dealId: id,
                                                                            id: item.id,
                                                                            paidAt: null,
                                                                        },
                                                                    )
                                                                }
                                                            >
                                                                Снять
                                                            </AdminButton>
                                                        </span>
                                                    ) : (
                                                        <AdminButton
                                                            className="min-h-9 px-4 py-1.5 text-[13px]"
                                                            onClick={() =>
                                                                setPayoutFor(
                                                                    item,
                                                                )
                                                            }
                                                        >
                                                            Выплачено
                                                        </AdminButton>
                                                    )
                                                }
                                            />
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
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
                    {deal.kickback > 0 && (
                        <Row label="БЭК">{format.rub(deal.kickback)}</Row>
                    )}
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

            {panel === "deal" && <DealDialog deal={deal} onClose={close} />}
            {panel !== null && typeof panel === "object" && (
                <PlacementDialog
                    dealId={id}
                    placement={panel.placement ?? undefined}
                    number={panel.number}
                    onClose={close}
                />
            )}
            {payoutFor && (
                <PayoutModal
                    dealId={id}
                    placement={payoutFor}
                    onClose={() => setPayoutFor(null)}
                />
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
