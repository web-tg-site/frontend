import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import {
    toReportPeriodParams,
    type ReportPeriodState,
} from "@/shared/lib/report-period";
import { useToast } from "@/shared/lib/toast";
import { $apiAdmin, getErrorMessage } from "@/shared/utils";
import type {
    ChannelOwner,
    ChannelOwnerPayload,
    PayoutsResponse,
    BonusRate,
    CostItemPayload,
    CostItemsResponse,
    Debt,
    DebtsResponse,
    ManagerBase,
    ReportResponse,
    ClientDetail,
    ClientPayload,
    ClientSummary,
    Deal,
    DealPayload,
    FinanceOverview,
    FundHistoryItem,
    FundsResponse,
    FinanceRate,
    FinanceSettings,
    Lead,
    LeadRecipients,
    Manager,
    Overview,
    PayMethod,
    PlacementPayload,
    SiteAnalytics,
    UsdtRate,
} from "./types";

/** Сделки, заявки и деньги связаны: любое изменение обновляет их вместе. */
const CRM_KEY = "crm";

const get = async <T>(url: string, params?: object) =>
    (await $apiAdmin.get<T>(url, { params })).data;

/** Текущий курс USDT: обновляем раз в 5 минут, пока открыто окно */
export const useUsdtRate = (enabled = true) =>
    useQuery({
        queryKey: [CRM_KEY, "usdt-rate"],
        queryFn: () => get<UsdtRate>("/deals/usdt-rate"),
        enabled,
        staleTime: 5 * 60_000,
        refetchInterval: 5 * 60_000,
        retry: 1,
    });

export const useChannelOwners = (enabled = true) =>
    useQuery({
        queryKey: [CRM_KEY, "channel-owners"],
        queryFn: () => get<ChannelOwner[]>("/channel-owners"),
        enabled,
        staleTime: 0,
    });

export const usePayouts = (period: ReportPeriodState) =>
    useQuery({
        queryKey: [CRM_KEY, "payouts", period],
        queryFn: () =>
            get<PayoutsResponse>(
                "/finance/payouts",
                toReportPeriodParams(period),
            ),
        placeholderData: keepPreviousData,
        staleTime: 0,
    });

export const useOverview = (period: ReportPeriodState) =>
    useQuery({
        queryKey: [CRM_KEY, "overview", period],
        queryFn: () => get<Overview>("/overview", toReportPeriodParams(period)),
        placeholderData: keepPreviousData,
        staleTime: 0,
    });

export const useLeads = (enabled = true) =>
    useQuery({
        queryKey: [CRM_KEY, "leads"],
        queryFn: () => get<Lead[]>("/leads"),
        enabled,
        staleTime: 0,
    });

const RECIPIENTS_KEY = ["lead-recipients"];

export const useLeadRecipients = () =>
    useQuery({
        queryKey: RECIPIENTS_KEY,
        queryFn: () => get<LeadRecipients>("/leads/recipients"),
        // Форма строится из ответа, поэтому старый список не показываем
        gcTime: 0,
        staleTime: 0,
        refetchOnWindowFocus: false,
    });

export const useSaveLeadRecipients = (onDone: () => void) => {
    const toast = useToast();
    return useMutation({
        mutationFn: (ids: number[]) =>
            $apiAdmin.put("/leads/recipients", { ids }),
        onSuccess: () => {
            toast.success("Получатели заявок сохранены");
            onDone();
        },
    });
};

export const useManagers = (enabled = true) =>
    useQuery({
        queryKey: [CRM_KEY, "managers"],
        queryFn: () => get<Manager[]>("/managers"),
        enabled,
    });

export const useDeals = () =>
    useQuery({
        queryKey: [CRM_KEY, "deals"],
        queryFn: () => get<Deal[]>("/deals"),
        staleTime: 0,
    });

export const useDeal = (id: number, enabled = true) =>
    useQuery({
        queryKey: [CRM_KEY, "deal", id],
        queryFn: () => get<Deal>(`/deals/${id}`),
        staleTime: 0,
        enabled,
        retry: false,
    });

export const useClients = () =>
    useQuery({
        queryKey: [CRM_KEY, "clients"],
        queryFn: () => get<ClientSummary[]>("/clients"),
        staleTime: 0,
    });

export const useClient = (id: number, enabled = true) =>
    useQuery({
        queryKey: [CRM_KEY, "client", id],
        queryFn: () => get<ClientDetail>(`/clients/${id}`),
        staleTime: 0,
        enabled,
        retry: false,
    });

export const useFinance = (period: ReportPeriodState) =>
    useQuery({
        queryKey: [CRM_KEY, "finance", period],
        queryFn: () =>
            get<FinanceOverview>("/finance", toReportPeriodParams(period)),
        placeholderData: keepPreviousData,
        staleTime: 0,
    });

export const useFunds = () =>
    useQuery({
        queryKey: [CRM_KEY, "funds"],
        queryFn: async () =>
            (await $apiAdmin.get<FundsResponse>("/finance/funds")).data,
    });

export const useFundHistory = (id: number | null) =>
    useQuery({
        queryKey: [CRM_KEY, "funds", id],
        enabled: id !== null,
        queryFn: async () =>
            (
                await $apiAdmin.get<{
                    id: number;
                    name: string;
                    items: FundHistoryItem[];
                }>(`/finance/funds/${id}`)
            ).data,
    });

/** Отчёт о прибыли за месяцы from…to, YYYY-MM */
export const useReport = (from: string, to: string) =>
    useQuery({
        queryKey: [CRM_KEY, "report", from, to],
        queryFn: () => get<ReportResponse>("/finance/report", { from, to }),
        placeholderData: keepPreviousData,
        staleTime: 0,
    });

export const useCostItems = (enabled = true) =>
    useQuery({
        queryKey: [CRM_KEY, "cost-items"],
        queryFn: () => get<CostItemsResponse>("/finance/items"),
        enabled,
        staleTime: 0,
    });

export const useDebts = () =>
    useQuery({
        queryKey: [CRM_KEY, "debts"],
        queryFn: () => get<DebtsResponse>("/finance/debts"),
        staleTime: 0,
        retry: false,
    });

export const useBonusRates = (personId: number) =>
    useQuery({
        queryKey: [CRM_KEY, "bonus", personId],
        queryFn: () => get<BonusRate[]>(`/people/${personId}/bonus`),
        // Форма строится из ответа, поэтому старый процент не показываем
        gcTime: 0,
        staleTime: 0,
        refetchOnWindowFocus: false,
    });

export const useFinanceSettings = () =>
    useQuery({
        queryKey: [CRM_KEY, "finance-settings"],
        queryFn: () => get<FinanceSettings>("/finance/settings"),
        staleTime: 0,
    });

export const useSiteAnalytics = (period: ReportPeriodState) =>
    useQuery({
        queryKey: [CRM_KEY, "analytics", period],
        queryFn: () =>
            get<SiteAnalytics>("/analytics", toReportPeriodParams(period)),
        placeholderData: keepPreviousData,
    });

interface ActionOptions<R> {
    success?: string;
    /** Ошибку покажет сама форма, уведомление не нужно. */
    silentError?: boolean;
    onDone?: (result: R) => void;
}

/** Изменение в CRM: после успеха обновляет все связанные данные, ошибку показывает уведомлением. */
export const useCrmAction = <V, R>(
    action: (variables: V) => Promise<R>,
    { success, silentError, onDone }: ActionOptions<R> = {},
) => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: action,
        onSuccess: async (result) => {
            await queryClient.invalidateQueries({ queryKey: [CRM_KEY] });
            if (success) toast.success(success);
            onDone?.(result);
        },
        onError: (error) => {
            if (!silentError) toast.error(getErrorMessage(error));
        },
    });
};

const send = async <T = unknown>(
    method: "post" | "put" | "delete",
    url: string,
    data?: object,
) => (await $apiAdmin.request<T>({ method, url, data })).data;

export const crmApi = {
    updateLead: ({
        id,
        ...data
    }: { id: number } & Partial<
        Pick<Lead, "status" | "managerId" | "note" | "clientId">
    >) => send("put", `/leads/${id}`, data),

    saveDeal: ({ id, ...data }: DealPayload & { id?: number }) =>
        id
            ? send<Deal>("put", `/deals/${id}`, data)
            : send<Deal>("post", "/deals", data),
    deleteDeal: (id: number) => send("delete", `/deals/${id}`),
    cancelDeal: ({ id, cancelled }: { id: number; cancelled: boolean }) =>
        send("put", `/deals/${id}/cancelled`, { cancelled }),
    addPayment: ({
        dealId,
        ...data
    }: {
        dealId: number;
        amount: number;
        paidAt: string;
        note?: string;
        method?: PayMethod;
        placementId?: number;
    }) => send("post", `/deals/${dealId}/payments`, data),
    savePlacement: ({
        dealId,
        id,
        ...data
    }: PlacementPayload & { dealId: number }) =>
        id
            ? send<Deal>("put", `/deals/${dealId}/placements/${id}`, data)
            : send<Deal>("post", `/deals/${dealId}/placements`, data),
    deletePlacement: ({ dealId, id }: { dealId: number; id: number }) =>
        send<Deal>("delete", `/deals/${dealId}/placements/${id}`),
    markPlacementPaid: ({
        dealId,
        id,
        paidAt,
    }: {
        dealId: number;
        id: number;
        paidAt: string;
    }) => send("post", `/deals/${dealId}/placements/${id}/paid`, { paidAt }),

    saveClient: ({ id, ...data }: ClientPayload & { id?: number }) =>
        id
            ? send<ClientDetail>("put", `/clients/${id}`, data)
            : send<ClientDetail>("post", "/clients", data),
    deleteClient: (id: number) => send("delete", `/clients/${id}`),
    deletePayment: ({ dealId, id }: { dealId: number; id: number }) =>
        send("delete", `/deals/${dealId}/payments/${id}`),
    setPayout: ({
        dealId,
        id,
        ...data
    }: {
        dealId: number;
        id: number;
        paidAt: string | null;
        payeeOwnerId?: number;
        payeeEntityId?: number;
    }) => send("put", `/deals/${dealId}/placements/${id}/payout`, data),
    saveChannelOwner: ({ id, ...data }: ChannelOwnerPayload) =>
        id
            ? send<ChannelOwner>("put", `/channel-owners/${id}`, data)
            : send<ChannelOwner>("post", "/channel-owners", data),

    saveExpense: ({
        id,
        ...data
    }: {
        id?: number;
        title: string;
        category: string;
        amount: number;
        spentAt: string;
        dealId?: number | null;
        note?: string;
        fundId?: number | null;
        payeeId?: number | null;
        payeeName?: string;
    }) =>
        send(
            id ? "put" : "post",
            `/finance/expenses${id ? `/${id}` : ""}`,
            data,
        ),
    saveFund: ({
        id,
        ...data
    }: {
        id?: number;
        name: string;
        description?: string;
        archived?: boolean;
        offbook?: boolean;
        icon?: string;
    }) =>
        send(id ? "put" : "post", `/finance/funds${id ? `/${id}` : ""}`, data),
    deleteFund: (id: number) => send("delete", `/finance/funds/${id}`),
    moveFund: ({
        id,
        ...data
    }: {
        id: number;
        amount: number;
        movedAt: string;
        note?: string;
    }) => send("post", `/finance/funds/${id}/moves`, data),
    deleteFundMove: ({ id, moveId }: { id: number; moveId: number }) =>
        send("delete", `/finance/funds/${id}/moves/${moveId}`),
    deleteExpense: (id: number) => send("delete", `/finance/expenses/${id}`),
    saveOpening: (data: {
        day: string;
        ip: number;
        card: number;
        usdt: number;
    }) => send("put", "/finance/opening", data),
    saveRate: (
        data: Omit<
            FinanceRate,
            | "id"
            | "validFrom"
            | "cardCostPercent"
            | "usdtCostPercent"
            | "usdtTaxPercent"
        > & {
            month: string;
            cardCostPercent?: number;
            usdtCostPercent?: number;
            usdtTaxPercent?: number;
        },
    ) => send("put", "/finance/rates", data),
    closeMonth: ({
        month,
        facts,
    }: {
        month: string;
        facts: Record<string, number>;
    }) => send("post", `/finance/report/${month}/close`, { facts }),
    reopenMonth: (month: string) =>
        send("post", `/finance/report/${month}/reopen`),
    saveCostItem: ({ id, ...data }: CostItemPayload & { id?: number }) =>
        send(id ? "put" : "post", `/finance/items${id ? `/${id}` : ""}`, data),
    deleteCostItem: (id: number) => send("delete", `/finance/items/${id}`),
    saveDebt: ({
        id,
        ...data
    }: Omit<Debt, "id" | "paid" | "payments" | "note"> & {
        id?: number;
        note: string;
    }) =>
        send(id ? "put" : "post", `/finance/debts${id ? `/${id}` : ""}`, data),
    deleteDebt: (id: number) => send("delete", `/finance/debts/${id}`),
    payDebt: ({
        id,
        ...data
    }: {
        id: number;
        amount: number;
        interest: number;
        paidAt: string;
        fundId: number | null;
    }) => send("post", `/finance/debts/${id}/payments`, data),
    saveAsset: ({
        id,
        ...data
    }: {
        id?: number;
        name: string;
        note: string;
        value: number;
    }) =>
        send(id ? "put" : "post", `/finance/assets${id ? `/${id}` : ""}`, data),
    deleteAsset: (id: number) => send("delete", `/finance/assets/${id}`),
    saveBonusRate: ({
        personId,
        ...data
    }: {
        personId: number;
        month: string;
        percent: number;
        base: ManagerBase;
    }) => send("put", `/people/${personId}/bonus`, data),
    deleteRate: (id: number) => send("delete", `/finance/rates/${id}`),
};
