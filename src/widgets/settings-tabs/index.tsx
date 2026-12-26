"use client";

import { AdminNavTabs } from "@/shared/admin";
import type { AdminRole } from "@/shared/types";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";

const TABS: { href: string; label: string; roles: AdminRole[] }[] = [
    {
        href: "/admin/settings",
        label: "Мой аккаунт",
        roles: ["founder", "admin", "moderator"],
    },
    {
        href: "/admin/roles",
        label: "Пользователи и роли",
        roles: ["founder", "admin"],
    },
    {
        href: "/admin/finance/settings",
        label: "Ставки, доли и журнал",
        roles: ["founder"],
    },
];

/** Вкладки настроек: состав зависит от роли. */
export const SettingsTabs = () => {
    const { data: profile } = useAdminProfile();
    const tabs = TABS.filter((tab) => profile && tab.roles.includes(profile.type));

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
