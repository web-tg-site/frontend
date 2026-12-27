import type { ReportPeriodResponse } from "@/shared/lib/report-period";

// Все суммы — целые копейки, дни — YYYY-MM-DD по Москве.

export type LeadStatus = "new" | "in_work" | "deal" | "rejected" | "spam";

export interface Manager {
    id: number;
    name: string;
}

export interface Lead {
    id: number;
    name: string | null;
    phone: string;
    telegram: string;
    comment: string | null;
    status: LeadStatus;
    note: string | null;
    managerId: number | null;
    manager: Manager | null;
    deal: { id: number } | null;
    sourceLabel: string | null;
    mailSent: boolean;
    createdAt: string;
}

export type DealStage =
    "draft" | "waiting" | "partial" | "pay_channels" | "done" | "cancelled";

export type DealContract = "service" | "agency";

export interface Placement {
    id: number;
    channelId: number | null;
    channelName: string;
    format: string | null;
    publishAt: string | null;
    clientPrice: number;
    cost: number;
    ownChannel: boolean;
    paidAt: string | null;
    erid: string | null;
}

export interface DealPayment {
    id: number;
    amount: number;
    paidAt: string;
    note: string | null;
}

export interface DealExpense {
    id: number;
    title: string;
    category: string;
    amount: number;
    spentAt: string;
}

export interface Deal {
    id: number;
    client: string;
    contract: DealContract;
    levyApplies: boolean;
    cancelled: boolean;
    amount: number | null;
    note: string | null;
    leadId: number | null;
    selectionId: string | null;
    manager: Manager | null;
    sourceLabel: string | null;
    createdAt: string;
    stage: DealStage;
    total: number;
    cost: number;
    directExpenses: number;
    margin: number;
    received: number;
    paidOut: number;
    clientDebt: number;
    channelDebt: number;
    placements: Placement[];
    payments: DealPayment[];
    expenses: DealExpense[];
}

export interface PlacementPayload {
    id?: number;
    channelId: number | null;
    channelName: string;
    format?: string;
    publishAt: string | null;
    clientPrice: number;
    cost: number;
    ownChannel: boolean;
    erid?: string;
}

export interface DealPayload {
    client: string;
    contract: DealContract;
    levyApplies: boolean;
    amount: number | null;
    note: string;
    managerId?: number | null;
    leadId?: number;
    selectionId?: string;
    placements: PlacementPayload[];
}

export interface FinanceSummary {
    received: number;
    channelCosts: number;
    directExpenses: number;
    margin: number;
    overhead: number;
    levy: number;
    managerBonus: number;
    tax: number;
    net: number;
}

export type TaxMode = "none" | "income" | "profit";
export type ManagerBase = "payment" | "margin";

export interface FinanceRate {
    id: number;
    validFrom: string;
    taxMode: TaxMode;
    taxPercent: number;
    levyPercent: number;
    managerPercent: number;
    managerBase: ManagerBase;
}

export interface FinanceExpense {
    id: number;
    title: string;
    category: string;
    amount: number;
    day: string;
    dealId: number | null;
    dealClient: string | null;
    note: string | null;
}

export interface FinanceOverview {
    period: ReportPeriodResponse;
    summary: FinanceSummary;
    previous: FinanceSummary | null;
    paidDeals: number;
    ratesMissing: boolean;
    pending: { fromClients: number; clientsCount: number; toChannels: number };
    expenses: FinanceExpense[];
    payments: {
        id: number;
        dealId: number;
        client: string;
        amount: number;
        day: string;
    }[];
    categories: string[];
}

export interface FinanceSettings {
    rates: FinanceRate[];
    log: { id: number; adminName: string; text: string; createdAt: string }[];
}

interface PeriodCount {
    count: number;
    previousCount: number | null;
    changePercent: number | null;
}

export interface SiteAnalytics {
    period: ReportPeriodResponse;
    trackingSince: string | null;
    visitors: PeriodCount;
    visits: PeriodCount;
    pageViews: PeriodCount;
    leads: PeriodCount;
    conversion: {
        percent: number | null;
        previousPercent: number | null;
        changePoints: number | null;
    };
    byDay: { date: string; visitors: number; visits: number; leads: number }[];
    funnel: { key: string; label: string; count: number }[];
    sources: {
        kind: string;
        label: string;
        visits: number;
        leads: number;
        deals: number;
        /** null — выручку видят только те, кому открыты финансы */
        received: number | null;
        top: { label: string; visits: number }[];
    }[];
    pages: {
        path: string;
        title: string | null;
        views: number;
        visitors: number;
    }[];
    categories: { name: string; views: number; adds: number }[];
    devices: { device: string; visits: number; percent: number }[];
}

/** Выручка − расходы − налоги = чистая прибыль. */
export interface FinanceTotals {
    revenue: number;
    /** Каналам, расходы сделок, общие расходы и бонусы менеджеров. */
    expenses: number;
    /** Налог и рекламный сбор. */
    taxes: number;
    net: number;
}

/** Клиенты, которые заплатили за период; fresh — заплатили впервые. */
export interface ClientsCount {
    total: number;
    fresh: number;
}

/** Части, закрытые для сотрудника, приходят null. */
export interface Overview {
    period: ReportPeriodResponse;
    newLeads: number | null;
    latestLeads:
        | Pick<
              Lead,
              | "id"
              | "name"
              | "telegram"
              | "status"
              | "sourceLabel"
              | "createdAt"
          >[]
        | null;
    openDeals: number | null;
    latestDeals: Pick<Deal, "id" | "client" | "stage" | "total">[] | null;
    clientDebt: number | null;
    leads: PeriodCount | null;
    site: Pick<SiteAnalytics, "visitors" | "conversion"> | null;
    channels: number;
    selections: number;
    finance: {
        totals: FinanceTotals;
        previous: FinanceTotals | null;
        clients: ClientsCount;
        previousClients: ClientsCount | null;
        ratesMissing: boolean;
    } | null;
}

/** Кому приходят письма о новых заявках. */
export interface LeadRecipients {
    /** Общая почта: на неё идут письма, если никто не выбран. */
    fallbackEmail: string | null;
    people: {
        id: number;
        name: string;
        email: string;
        photo: string | null;
        /** Без доступа к заявкам контакты клиентов не отправляем. */
        canReceive: boolean;
        selected: boolean;
    }[];
}
