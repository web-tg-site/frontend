/** Должность. founder — суперадмин: ему открыто всё. */
export type AdminRole =
    | "founder"
    | "admin"
    | "moderator"
    | "accountant"
    | "content"
    | "marketer";

/** Раздел админки, который можно открыть сотруднику. */
export type AdminAccess =
    | "leads"
    | "deals"
    | "all_deals"
    /** Продажи и оплаты на карту и в USDT */
    | "offbook_money"
    | "finance"
    | "analytics"
    | "catalog"
    | "selections";

export interface AdminResponse {
    id: number;
    name: string;
    email: string;
    type: AdminRole;
    /** Открытые разделы; у суперадмина здесь все. */
    access: AdminAccess[];
    photo: string | null;
}
