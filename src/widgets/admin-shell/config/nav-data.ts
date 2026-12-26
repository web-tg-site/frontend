import {
    ChartColumnBig,
    Handshake,
    Inbox,
    Layers,
    LayoutDashboard,
    ListChecks,
    Settings,
    Wallet,
} from "lucide-react";
import type { AdminRole } from "@/shared/types";
import type { NavItem } from "../types";

const ALL: AdminRole[] = ["founder", "admin", "moderator"];
const MANAGERS: AdminRole[] = ["founder", "admin"];

/** Основные разделы — верхнее меню-капсула. */
export const ADMIN_PRIMARY_NAV: NavItem[] = [
    { icon: LayoutDashboard, name: "Обзор", href: "/admin", roles: ALL },
    { icon: Inbox, name: "Заявки", href: "/admin/leads", roles: ALL },
    { icon: Handshake, name: "Сделки", href: "/admin/deals", roles: ALL },
    {
        icon: Wallet,
        name: "Финансы",
        href: "/admin/finance",
        roles: ["founder"],
        excludeHrefs: ["/admin/finance/settings"],
    },
    {
        icon: ChartColumnBig,
        name: "Аналитика",
        href: "/admin/analytics",
        roles: MANAGERS,
    },
    {
        icon: Layers,
        name: "Каталог",
        href: "/admin/channels",
        roles: MANAGERS,
        additionalHrefs: ["/admin/category", "/admin/hero", "/admin/map"],
    },
    {
        icon: Layers,
        name: "Каталог",
        href: "/admin/catalog",
        roles: ["moderator"],
        additionalHrefs: ["/admin/category-check"],
    },
    {
        icon: ListChecks,
        name: "Подборки",
        href: "/admin/personal-selection",
        roles: ALL,
    },
];

/** Служебные разделы — узкая боковая панель иконок. */
export const ADMIN_RAIL_NAV: NavItem[] = [
    {
        icon: Settings,
        name: "Настройки",
        href: "/admin/settings",
        roles: ALL,
        additionalHrefs: ["/admin/roles", "/admin/finance/settings"],
    },
];
