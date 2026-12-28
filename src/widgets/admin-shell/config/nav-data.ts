import {
    Building2,
    ChartColumnBig,
    Inbox,
    Layers,
    LayoutDashboard,
    ListChecks,
    Megaphone,
    Settings,
    Wallet,
} from "lucide-react";
import type { NavItem } from "../types";

/** Основные разделы — верхнее меню-капсула. */
export const ADMIN_PRIMARY_NAV: NavItem[] = [
    { icon: LayoutDashboard, name: "Дашборд", href: "/admin" },
    { icon: Inbox, name: "Заявки", href: "/admin/leads", access: "leads" },
    {
        icon: Building2,
        name: "Клиенты",
        href: "/admin/clients",
        access: "deals",
    },
    { icon: Megaphone, name: "РК", href: "/admin/deals", access: "deals" },
    {
        icon: Wallet,
        name: "Финансы",
        href: "/admin/finance",
        access: "finance",
        excludeHrefs: ["/admin/finance/settings"],
    },
    {
        icon: ChartColumnBig,
        name: "Аналитика",
        href: "/admin/analytics",
        access: "analytics",
    },
    {
        icon: Layers,
        name: "Каталог",
        href: "/admin/channels",
        access: "catalog",
        additionalHrefs: ["/admin/category", "/admin/hero", "/admin/map"],
    },
    {
        icon: Layers,
        name: "Каталог",
        href: "/admin/catalog",
        access: "selections",
        // Кто правит каталог, видит пункт выше
        hiddenFor: "catalog",
        additionalHrefs: ["/admin/category-check"],
    },
    {
        icon: ListChecks,
        name: "Подборки",
        href: "/admin/personal-selection",
        access: "selections",
    },
];

/** Служебные разделы — узкая боковая панель иконок. */
export const ADMIN_RAIL_NAV: NavItem[] = [
    {
        icon: Settings,
        name: "Настройки",
        href: "/admin/settings",
        additionalHrefs: ["/admin/roles", "/admin/finance/settings"],
    },
];
