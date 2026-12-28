"use client";

import { useDeal } from "@/entities/crm";
import { AdminLoading } from "@/shared/admin";
import { toRublesInput } from "@/shared/utils";
import { DealForm } from "./deal-form";
import { DealNotFound } from "./deal-not-found";

export const EditDeal = ({ id }: { id: number }) => {
    const { data: deal, isLoading, isFetchedAfterMount } = useDeal(id);

    // Форма берёт значения один раз, поэтому ждём свежие данные, а не кэш
    if (isLoading || (deal && !isFetchedAfterMount)) return <AdminLoading />;
    if (!deal) return <DealNotFound />;

    return (
        <DealForm
            id={id}
            initial={{
                title: deal.title ?? "",
                clientId: deal.clientId,
                client: deal.client,
                contract: deal.contract,
                levyApplies: deal.levyApplies,
                amount: toRublesInput(deal.amount),
                note: deal.note ?? "",
                managerId: deal.manager?.id ?? null,
                placements: deal.placements.map((item) => ({
                    key: String(item.id),
                    id: item.id,
                    channelId: item.channelId,
                    channelName: item.channelName,
                    format: item.format ?? "",
                    publishAt: item.publishAt ?? "",
                    clientPrice: toRublesInput(item.clientPrice),
                    cost: toRublesInput(item.cost),
                    ownChannel: item.ownChannel,
                    erid: item.erid ?? "",
                    commissionPercent:
                        item.commissionPercent === null
                            ? ""
                            : String(item.commissionPercent),
                    terms: item.terms ?? "",
                    payMethod: item.payMethod,
                    sellerId: item.seller?.id ?? null,
                    paid: Boolean(item.paidAt),
                })),
            }}
        />
    );
};
