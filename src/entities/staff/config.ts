import type { AdminAccess, AdminRole } from "@/shared/types";

export const SUPERADMIN: AdminRole = "founder";

export const ACCESS_SECTIONS: { value: AdminAccess; label: string }[] = [
    { value: "leads", label: "Заявки" },
    { value: "deals", label: "Клиенты и свои РК" },
    { value: "all_deals", label: "РК: все" },
    {
        value: "offbook_money",
        label: "Оплаты на карту и в USDT (без этого видно только ИП)",
    },
    { value: "finance", label: "Финансы и ставки" },
    { value: "analytics", label: "Аналитика сайта" },
    {
        value: "catalog",
        label: "Каталог: каналы, категории, первый экран, карта",
    },
    { value: "selections", label: "Подборки" },
];

/**
 * Должности. access — разделы, которые включаются вместе с должностью;
 * у конкретного человека их можно поправить.
 */
export const ROLES: Record<
    AdminRole,
    { label: string; hint: string; access: AdminAccess[] }
> = {
    founder: {
        label: "Суперадмин",
        hint: "Открыто всё. Только он добавляет людей и меняет им роли.",
        access: ACCESS_SECTIONS.map(({ value }) => value),
    },
    admin: {
        label: "Администратор",
        hint: "Ведёт сайт и клиентов. Денег и сотрудников не видит.",
        access: [
            "leads",
            "deals",
            "offbook_money",
            "analytics",
            "catalog",
            "selections",
        ],
    },
    moderator: {
        label: "Менеджер",
        hint: "Заявки, клиенты, свои РК и подборки для клиентов.",
        access: ["leads", "deals", "offbook_money", "selections"],
    },
    accountant: {
        label: "Бухгалтер",
        hint: "Все РК, оплаты, расходы и ставки. Видит только приходы на ИП.",
        access: ["deals", "all_deals", "finance"],
    },
    content: {
        label: "Контент-менеджер",
        hint: "Каналы, категории, первый экран, карта и подборки.",
        access: ["catalog", "selections"],
    },
    marketer: {
        label: "Маркетолог",
        hint: "Аналитика сайта и заявки с источниками.",
        access: ["leads", "analytics"],
    },
};

export const ROLE_OPTIONS = (Object.keys(ROLES) as AdminRole[]).map(
    (value) => ({ value, label: ROLES[value].label }),
);

/** Доступы человека отличаются от стандартных для его должности. */
export const hasCustomAccess = (type: AdminRole, access: AdminAccess[]) =>
    [...access].sort().join() !== [...ROLES[type].access].sort().join();
