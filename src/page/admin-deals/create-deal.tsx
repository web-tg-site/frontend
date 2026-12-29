"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useLeads } from "@/entities/crm";
import { getSelection } from "@/features/selection-form/api/get-selection";
import { AdminLoading } from "@/shared/admin";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { AdminDeals } from "./index";
import {
    costInput,
    DEFAULT_PERCENT,
    DealForm,
    emptyPlacement,
    type DealDraft,
} from "./deal-form";

/** Новая РК: пустая, для клиента (?client=), из заявки (?lead=) или из подборки (?selection=). */
export const CreateDeal = () => {
    const params = useSearchParams();
    const leadId = Number(params.get("lead")) || undefined;
    const selectionId = params.get("selection") || undefined;

    const { data: profile } = useAdminProfile();
    const leads = useLeads(Boolean(leadId));
    const selection = useQuery({
        queryKey: ["deal-selection", selectionId],
        queryFn: () => getSelection(selectionId as string),
        enabled: Boolean(selectionId),
    });

    if (
        !profile ||
        (leadId && leads.isLoading) ||
        (selectionId && selection.isLoading)
    ) {
        return <AdminLoading title="Готовим РК..." />;
    }

    const lead = leads.data?.find((item) => item.id === leadId);

    // Обычная РК создаётся во всплывающем окне, размещения — потом внутри неё.
    // Полная форма осталась только для подборки: каналы приходят из неё сразу
    if (!selectionId) {
        return (
            <AdminDeals
                start={{
                    clientId: Number(params.get("client")) || null,
                    clientHint: lead?.name ?? lead?.telegram ?? "",
                    note: lead?.comment ?? "",
                    managerId: lead?.managerId ?? profile.id,
                    leadId: lead?.id,
                }}
            />
        );
    }
    const initial: DealDraft = {
        title: "",
        clientId: Number(params.get("client")) || null,
        client: selection.data?.for.name ?? lead?.name ?? lead?.telegram ?? "",
        contract: "service",
        levyApplies: true,
        amount: "",
        note: lead?.comment ?? "",
        managerId: lead?.managerId ?? profile.id,
        placements: selection.data
            ? selection.data.selection.map((channel) => ({
                  ...emptyPlacement(),
                  channelId: Number(channel.id),
                  channelName: channel.name,
                  clientPrice: String(channel.coast),
                  cost: costInput(String(channel.coast), DEFAULT_PERCENT) ?? "",
              }))
            : [emptyPlacement()],
    };

    return (
        <DealForm
            initial={initial}
            leadId={lead?.id}
            selectionId={selection.data?.id}
        />
    );
};
