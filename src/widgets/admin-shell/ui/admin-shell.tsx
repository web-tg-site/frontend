"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { MotionConfig } from "framer-motion";
import { SwayLogo } from "@/shared/admin";
import { useAdminProfile } from "../api/use-admin-profile";
import { ADMIN_PRIMARY_NAV, ADMIN_RAIL_NAV } from "../config";
import { getPageTransitionKey } from "../lib";
import type { NavItem } from "../types";
import { AdminRail } from "./admin-rail";
import { AdminTopNav } from "./admin-top-nav";
import { AdminUserChip } from "./admin-user-chip";

/**
 * RU: Каркас админки по образцу OVEL CRM: прозрачная шапка с логотипом,
 * RU: меню-капсулой и пользователем, узкая панель иконок слева, контент.
 * RU: Пункты меню берутся из ADMIN_PRIMARY_NAV / ADMIN_RAIL_NAV и фильтруются по роли.
 * RU: На телефоне боковая панель переезжает вниз экрана, меню прокручивается вбок.
 * EN: Admin shell: blurred topbar with capsule nav, icon rail and content.
 */
export const AdminShell = ({ children }: { children: React.ReactNode }) => {
    const { data: profile, isLoading } = useAdminProfile();
    const pathname = usePathname();

    const { primary, rail } = useMemo(() => {
        const visible = (items: NavItem[]) =>
            items.filter(
                ({ access, hiddenFor }) =>
                    profile &&
                    (!access || profile.access.includes(access)) &&
                    !(hiddenFor && profile.access.includes(hiddenFor)),
            );

        return {
            primary: visible(ADMIN_PRIMARY_NAV),
            rail: visible(ADMIN_RAIL_NAV),
        };
    }, [profile]);

    return (
        // RU: reducedMotion="user" — при «уменьшить движение» в системе подложки не ездят.
        <MotionConfig reducedMotion="user">
            <div className="grid min-h-screen grid-cols-[76px_minmax(0,1fr)] grid-rows-[auto_1fr] bg-background max-md:grid-cols-1">
                <header className="sticky top-0 z-40 col-span-full grid grid-cols-[1fr_auto_1fr] items-center gap-5 bg-background/80 px-6 py-3.5 backdrop-blur-[18px] backdrop-saturate-[1.4] max-[1180px]:grid-cols-[auto_minmax(0,1fr)_auto] max-md:grid-cols-[1fr_auto] max-md:gap-3 max-md:px-3.5">
                    <Link
                        href="/admin"
                        aria-label="SWAY Media: дашборд"
                        className="justify-self-start pl-1.5 text-ink transition-opacity hover:opacity-80"
                    >
                        <SwayLogo className="h-7" />
                    </Link>

                    <div className="min-w-0 max-md:order-last max-md:col-span-full">
                        <AdminTopNav
                            items={primary}
                            pathname={pathname}
                            loading={isLoading}
                        />
                    </div>

                    <div className="flex items-center gap-2.5 justify-self-end">
                        <AdminUserChip
                            name={profile?.name}
                            email={profile?.email}
                            photo={profile?.photo}
                            loading={isLoading}
                        />
                    </div>
                </header>

                <AdminRail
                    items={rail}
                    pathname={pathname}
                    loading={isLoading}
                />

                <main className="min-w-0 px-7 pt-2.5 pb-14 pl-5 max-md:px-3.5 max-md:pb-28">
                    <div
                        key={getPageTransitionKey(pathname)}
                        className="*:animate-page-in"
                    >
                        {children}
                    </div>
                </main>
            </div>
        </MotionConfig>
    );
};
