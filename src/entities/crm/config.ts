import type { AdminBadgeTone } from "@/shared/admin";
import type { DealContract, DealStage, LeadStatus } from "./types";

type Badge = { label: string; tone: AdminBadgeTone };

export const LEAD_STATUSES: Record<LeadStatus, Badge> = {
    new: { label: "Новая", tone: "accent" },
    in_work: { label: "В работе", tone: "warning" },
    deal: { label: "Сделка", tone: "positive" },
    rejected: { label: "Отказ", tone: "muted" },
    spam: { label: "Спам", tone: "muted" },
};

export const DEAL_STAGES: Record<DealStage, Badge> = {
    draft: { label: "Черновик", tone: "neutral" },
    waiting: { label: "Ждём оплату", tone: "warning" },
    partial: { label: "Оплачена частично", tone: "warning" },
    pay_channels: { label: "Заплатить каналам", tone: "accent" },
    done: { label: "Закрыта", tone: "positive" },
    cancelled: { label: "Отменена", tone: "muted" },
};

export const CONTRACTS: Record<DealContract, string> = {
    service: "Договор услуг",
    agency: "Агентский договор",
};
