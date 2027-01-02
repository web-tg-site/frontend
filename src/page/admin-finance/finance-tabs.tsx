"use client";

import { useSyncExternalStore } from "react";
import { AdminNavTabs } from "@/shared/admin";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";

const TABS = [
    { href: "/admin/finance", label: "Обзор" },
    { href: "/admin/finance/report", label: "Отчёт" },
    { href: "/admin/finance/payouts", label: "Выплаты админам" },
    { href: "/admin/finance/items", label: "Статьи расходов" },
];
const DEBTS = { href: "/admin/finance/debts", label: "Долги и активы" };

/** Вкладки «Финансов»: долги и активы видит только суперадмин */
export const FinanceTabs = () => {
    const { data: profile } = useAdminProfile();
    // Профиль может прийти раньше, чем страница оживёт в браузере:
    // первый рендер обязан совпасть с серверным
    const hydrated = useSyncExternalStore(
        () => () => undefined,
        () => true,
        () => false,
    );
    return (
        <AdminNavTabs
            tabs={
                hydrated && profile?.type === "founder"
                    ? [...TABS, DEBTS]
                    : TABS
            }
            aria-label="Разделы финансов"
            layoutId="finance-tabs"
        />
    );
};
