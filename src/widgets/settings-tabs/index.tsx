"use client";

import { AdminNavTabs } from "@/shared/admin";
import type { AdminResponse } from "@/shared/types";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";

const TABS: {
    href: string;
    label: string;
    isOpen: (profile: AdminResponse) => boolean;
}[] = [
    {
        href: "/admin/settings",
        label: "Мой аккаунт",
        isOpen: () => true,
    },
    {
        href: "/admin/roles",
        label: "Пользователи",
        isOpen: ({ type }) => type === "founder",
    },
    {
        href: "/admin/finance/settings",
        label: "Ставки",
        isOpen: ({ access }) => access.includes("finance"),
    },
    {
        href: "/admin/finance/funds",
        label: "Фонды",
        // Фондами управляют суперадмин и бухгалтеры
        isOpen: ({ type }) => type === "founder" || type === "accountant",
    },
];

/** Вкладки настроек: состав зависит от роли. */
export const SettingsTabs = () => {
    const { data: profile } = useAdminProfile();
    const tabs = TABS.filter((tab) => profile && tab.isOpen(profile));

    if (tabs.length < 2) return null;

    return (
        <AdminNavTabs
            tabs={tabs}
            aria-label="Разделы настроек"
            layoutId="settings-tabs"
            className="mb-5"
        />
    );
};
