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
    clientId: number | null;
    client: { id: number; name: string } | null;
    sourceLabel: string | null;
    mailSent: boolean;
    createdAt: string;
}

export type DealStage =
    "draft" | "waiting" | "partial" | "pay_channels" | "done" | "cancelled";

export type DealContract = "service" | "agency";

/** Куда клиент платит: расчётный счёт ИП, карта, USDT */
export type PayMethod = "ip" | "card" | "usdt";

export interface Placement {
    id: number;
    channelId: number | null;
    channelName: string;
    format: string | null;
    publishAt: string | null;
    clientPrice: number;
    cost: number;
    ownChannel: boolean;
    /** Выплата админу отмечена */
    paidAt: string | null;
    erid: string | null;
    commissionPercent: number | null;
    terms: string | null;
    payMethod: PayMethod;
    /** Курс USDT, если суммы вводили в долларах */
    usdtRate: number | null;
    seller: Manager | null;
    /** Посты по датам: в одном канале можно купить несколько */
    posts: PlacementPost[];
    /** Сколько клиент уже заплатил за это размещение */
    received: number;
}

export interface PlacementPost {
    id: number | null;
    publishAt: string | null;
    /** «ЧЧ:ММ» по Москве, необязательно */
    publishTime: string | null;
    note: string | null;
}

export interface DealPayment {
    id: number;
    amount: number;
    paidAt: string;
    note: string | null;
    method: PayMethod;
    placementId: number | null;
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
    title: string | null;
    /** Название для списков: своё или имя клиента */
    name: string;
    client: string;
    clientId: number | null;
    clientLegalName: string | null;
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

export interface UsdtRate {
    /** Рублей за 1 USDT */
    rate: number;
    source: "market" | "cbr";
    updatedAt: string;
}

export interface PlacementPayload {
    usdtRate?: number | null;
    id?: number;
    channelId: number | null;
    channelName: string;
    format?: string;
    publishAt: string | null;
    clientPrice: number;
    cost: number;
    ownChannel: boolean;
    erid?: string;
    commissionPercent?: number | null;
    terms?: string;
    payMethod?: PayMethod;
    sellerId?: number | null;
    posts?: {
        publishAt: string | null;
        publishTime?: string | null;
        note?: string;
    }[];
}

export interface DealPayload {
    title?: string;
    clientId?: number;
    client?: string;
    contract: DealContract;
    levyApplies: boolean;
    amount: number | null;
    note: string;
    managerId?: number | null;
    leadId?: number;
    selectionId?: string;
    /** Нет — размещения не трогаем: их ведут по одному внутри РК */
    placements?: PlacementPayload[];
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
    /** Из какого фонда; пусто — со счёта */
    fundId: number | null;
    fundName: string | null;
    /** Кому заплатили */
    payeeId: number | null;
    payeeName: string | null;
}

/** Фонд: деньги, отложенные под цель */
export interface Fund {
    id: number;
    name: string;
    description: string | null;
    archived: boolean;
    /** Фонд из денег с карты и USDT: виден только тем, кому они открыты */
    offbook: boolean;
    /** Ключ иконки из FUND_ICONS */
    icon: string | null;
    deposited: number;
    spent: number;
    balance: number;
}

export interface FundsResponse {
    canManage: boolean;
    /** Можно завести фонд из денег с карты и USDT */
    canOffbook: boolean;
    /** Свободно на счёте: пришло минус выплаты, расходы со счёта и фонды */
    freeCash: number;
    funds: Fund[];
}

export interface FundHistoryItem {
    key: string;
    moveId?: number;
    expenseId?: number;
    kind: "deposit" | "withdraw" | "expense";
    title: string;
    subtitle?: string;
    amount: number;
    day: string;
    note: string | null;
}

export interface FinanceOverview {
    period: ReportPeriodResponse;
    /** ip — в цифрах только приходы на ИП */
    scope: "all" | "ip";
    summary: FinanceSummary;
    previous: FinanceSummary | null;
    paidDeals: number;
    ratesMissing: boolean;
    pending: { fromClients: number; clientsCount: number; toChannels: number };
    expenses: FinanceExpense[];
    freeCash: number;
    funds: {
        id: number;
        name: string;
        icon: string | null;
        offbook: boolean;
        balance: number;
        added: number;
        spent: number;
    }[];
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

export interface ClientContact {
    id?: number;
    name: string;
    role: string | null;
    phone: string | null;
    email: string | null;
    telegram: string | null;
    isPrimary: boolean;
}

/** Итоги клиента по РК, которые видит сотрудник */
export interface ClientStats {
    campaigns: number;
    activeCampaigns: number;
    total: number;
    received: number;
    debt: number;
    /** Плановая валовая прибыль */
    margin: number;
    marginPercent: number | null;
    lastPublishAt: string | null;
}

export interface ClientSummary {
    id: number;
    name: string;
    legalName: string | null;
    taxId: string | null;
    activity: string | null;
    avatar: string | null;
    manager: Manager | null;
    primaryContact: Pick<ClientContact, "name" | "telegram" | "phone"> | null;
    createdAt: string;
    stats: ClientStats;
}

export interface ClientDetail {
    id: number;
    name: string;
    legalName: string | null;
    taxId: string | null;
    activity: string | null;
    website: string | null;
    avatar: string | null;
    notes: string | null;
    managerId: number | null;
    manager: Manager | null;
    contacts: ClientContact[];
    createdAt: string;
    stats: ClientStats;
    campaigns: Deal[];
}

export interface ClientPayload {
    name: string;
    legalName?: string;
    taxId?: string;
    activity?: string;
    website?: string;
    avatar?: string | null;
    notes?: string;
    managerId?: number | null;
    contacts: {
        name: string;
        role?: string;
        phone?: string;
        email?: string;
        telegram?: string;
        isPrimary: boolean;
    }[];
}

/** Продажа одной строкой, как в «SM Продажи» */
