"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, UserRound } from "lucide-react";
import {
    format,
    OwnerDialog,
    useChannelOwners,
    usePayouts,
    type ChannelOwner,
} from "@/entities/crm";
import {
    AdminButton,
    AdminCard,
    AdminEmptyState,
    AdminLoading,
    AdminMetricCard,
    AdminPageHeader,
    AdminPeriodPicker,
} from "@/shared/admin";
import { useReportPeriodSearchParams } from "@/shared/lib/report-period";
import { cn } from "@/shared/utils";
import { FinanceTabs } from "./finance-tabs";

/** Сколько, какому админу и на какое юрлицо выплачено за период */
export const FinancePayouts = () => {
    const { state, setState } = useReportPeriodSearchParams();
    const { data, isLoading, isError, isFetching } = usePayouts(state);
    const { data: owners } = useChannelOwners();
    const [open, setOpen] = useState<string | null>(null);
    const [owner, setOwner] = useState<ChannelOwner | null>(null);
    const unknown = data?.groups.find((group) => !group.owner);

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                className="mb-1"
                title="Финансы"
                description={
                    data?.scope === "ip"
                        ? "Выплаты админам по размещениям с оплатой на ИП"
                        : "Кому из админов каналов и на какое юрлицо заплатили"
                }
            />
            <FinanceTabs />
            <AdminPeriodPicker
                value={state}
                onChange={setState}
                resolved={data?.period}
                pending={isFetching}
            />
            {isLoading ? (
                <AdminLoading title="Считаем выплаты..." />
            ) : isError || !data ? (
                <p className="py-20 text-center text-muted">
                    Не удалось загрузить выплаты
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <AdminMetricCard
                            emphasis
                            label="Выплачено админам"
                            value={format.rub(data.total)}
                            hint={`Выплат: ${data.count}`}
                        />
                        <AdminMetricCard
                            label="Получателей"
                            value={String(
                                data.groups.length - (unknown ? 1 : 0),
                            )}
                            hint="Каждое юрлицо отдельно"
                        />
                        <AdminMetricCard
                            label="Без получателя"
                            value={format.rub(unknown?.total ?? 0)}
                            hint={
                                unknown
                                    ? "Укажите, кому платили, в карточке РК"
                                    : "У всех выплат указано, кому"
                            }
                        />
                    </div>
                    {data.groups.length === 0 && (
                        <AdminEmptyState
                            icon={<UserRound size={20} />}
                            title="Выплат за этот период нет"
                            description="Они появятся, когда в карточке РК отметят выплату админу"
                        />
                    )}
                    {data.groups.length > 0 && (
                        <AdminCard className="px-6 py-2">
                            {data.groups.map((group) => {
                                const isOpen = open === group.key;
                                const card = owners?.find(
                                    (item) => item.id === group.owner?.id,
                                );
                                const channels = [
                                    ...new Set(
                                        group.items.map(
                                            (item) => item.channelName,
                                        ),
                                    ),
                                ];
                                return (
                                    <div
                                        key={group.key}
                                        className="border-b border-line-soft last:border-0"
                                    >
                                        <button
                                            type="button"
                                            aria-expanded={isOpen}
                                            onClick={() =>
                                                setOpen(
                                                    isOpen ? null : group.key,
                                                )
                                            }
                                            className="flex w-full cursor-pointer items-center gap-4 py-4 text-left"
                                        >
                                            <span className="min-w-0 flex-1">
                                                <b
                                                    className={cn(
                                                        "block truncate text-[15px] font-semibold",
                                                        group.owner
                                                            ? "text-ink"
                                                            : "text-warning",
                                                    )}
                                                >
                                                    {group.entity?.name ??
                                                        group.owner?.name ??
                                                        "Получатель не указан"}
                                                </b>
                                                <small className="block truncate text-[13px] text-muted">
                                                    {[
                                                        group.entity
                                                            ? group.entity.taxId
                                                                ? `ИНН ${group.entity.taxId}`
                                                                : "ИНН не указан"
                                                            : group.owner &&
                                                              "Без юрлица",
                                                        group.entity &&
                                                            group.owner?.name,
                                                        channels.join(", "),
                                                    ]
                                                        .filter(Boolean)
                                                        .join(" · ")}
                                                </small>
                                            </span>
                                            <span className="text-right tabular-nums">
                                                <b className="block text-[15px] font-semibold whitespace-nowrap">
                                                    {format.rub(group.total)}
                                                </b>
                                                <small className="text-xs text-muted">
                                                    выплат: {group.items.length}
                                                </small>
                                            </span>
                                            <ChevronDown
                                                size={18}
                                                className={cn(
                                                    "flex-none text-muted transition",
                                                    isOpen && "rotate-180",
                                                )}
                                            />
                                        </button>
                                        {isOpen && (
                                            <div className="mb-4 rounded-[16px] bg-surface-2/60 px-5 py-2">
                                                {group.items.map((item) => (
                                                    <Link
                                                        key={item.placementId}
                                                        href={`/admin/deals/${item.dealId}`}
                                                        className="flex items-center gap-4 border-b border-line-soft py-2.5 text-[14px] tabular-nums hover:text-accent"
                                                    >
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block truncate">
                                                                {
                                                                    item.channelName
                                                                }
                                                            </span>
                                                            <small className="block truncate text-xs text-muted">
                                                                {format.day(
                                                                    item.day,
                                                                )}{" "}
                                                                · РК «
                                                                {item.dealName}»
                                                            </small>
                                                        </span>
                                                        <b className="font-medium whitespace-nowrap">
                                                            {format.rub(
                                                                item.amount,
                                                            )}
                                                        </b>
                                                    </Link>
                                                ))}
                                                {card && (
                                                    <div className="py-3">
                                                        <AdminButton
                                                            variant="secondary"
                                                            onClick={() =>
                                                                setOwner(card)
                                                            }
                                                        >
                                                            Контакты и реквизиты
                                                        </AdminButton>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </AdminCard>
                    )}
                </>
            )}
            {owner && (
                <OwnerDialog owner={owner} onClose={() => setOwner(null)} />
            )}
        </div>
    );
};
