"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { ThemeSwitch } from "@/features/theme-switcher";
import { logout } from "../api/logout";
import { isNavItemActive } from "../lib";
import type { AdminNavProps } from "../types";
import { AdminRailButton, AdminRailLink } from "./admin-rail-link";

const RAIL_GROUP_CLASS =
    "flex flex-col items-center gap-1 rounded-full bg-card p-[5px] shadow-card max-md:flex-row max-md:shadow-float";

/**
 * RU: Узкая боковая панель иконок: тема, служебные разделы, выход.
 * EN: Narrow icon rail: theme switch, service sections and logout.
 */
export const AdminRail = ({ items, pathname, loading }: AdminNavProps) => {
    const [leaving, setLeaving] = useState(false);

    const handleLogout = async () => {
        setLeaving(true);
        await logout();
    };

    return (
        // RU: z-30 поднимает панель (и её подсказки) над контентом страницы: карточки
        // RU: в <main> идут позже в DOM и иначе перекрывают подсказку. Шапка — z-40, модалки — выше.
        <aside
            aria-label="Дополнительная навигация"
            className="sticky top-[84px] z-30 flex h-[calc(100vh-100px)] flex-col items-center gap-3 pt-2 pl-4 max-md:fixed max-md:inset-x-3.5 max-md:top-auto max-md:bottom-3.5 max-md:h-auto max-md:flex-row max-md:p-0"
        >
            <div className={RAIL_GROUP_CLASS}>
                <ThemeSwitch className="max-md:flex-row" />
            </div>

            {loading ? (
                <div className={RAIL_GROUP_CLASS}>
                    {Array.from({ length: 2 }).map((_, index) => (
                        <span
                            key={index}
                            className="h-[38px] w-[38px] animate-pulse rounded-full bg-surface-2"
                        />
                    ))}
                </div>
            ) : (
                items.length > 0 && (
                    <div className={RAIL_GROUP_CLASS}>
                        {items.map((item) => (
                            <AdminRailLink
                                key={item.href}
                                item={item}
                                active={isNavItemActive(item, pathname)}
                            />
                        ))}
                    </div>
                )
            )}

            <div className={`${RAIL_GROUP_CLASS} mt-auto max-md:mt-0 max-md:ml-auto`}>
                <AdminRailButton
                    label="Выйти"
                    icon={LogOut}
                    disabled={leaving}
                    onClick={handleLogout}
                />
            </div>
        </aside>
    );
};
