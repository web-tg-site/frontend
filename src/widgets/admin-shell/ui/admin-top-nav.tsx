"use client";

import Link from "next/link";
import { AdminSlidingPill } from "@/shared/admin";
import { useScrollActiveIntoView } from "@/shared/lib/use-scroll-active-into-view";
import { cn } from "@/shared/utils";
import { isNavItemActive } from "../lib";
import type { AdminNavProps } from "../types";

/**
 * RU: Верхнее меню-капсула: чёрная пилюля переезжает к активному пункту (как в OVEL CRM).
 * EN: Top capsule menu with a sliding pill indicator.
 */
export const AdminTopNav = ({ items, pathname, loading }: AdminNavProps) => {
    const trackRef = useScrollActiveIntoView<HTMLElement>(
        '[aria-current="page"]',
        `${pathname}:${loading}`,
    );

    if (loading) {
        return (
            <div className="flex h-[46px] items-center gap-1 rounded-full bg-card p-[5px] shadow-card">
                {Array.from({ length: 4 }).map((_, index) => (
                    <span
                        key={index}
                        className="h-[34px] w-24 animate-pulse rounded-full bg-surface-2"
                    />
                ))}
            </div>
        );
    }

    return (
        <nav
            ref={trackRef}
            aria-label="Основная навигация"
            className="no-scrollbar relative flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-card p-[5px] shadow-card"
        >
            {items.map((item) => {
                const active = isNavItemActive(item, pathname);

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "relative z-[1] flex-none rounded-full px-[17px] py-[9px] text-[13px] font-medium transition-colors duration-300 ease-soft",
                            active
                                ? "text-on-ink"
                                : "text-muted hover:text-ink",
                        )}
                    >
                        {active && (
                            <AdminSlidingPill layoutId="admin-top-nav-indicator" />
                        )}
                        {item.name}
                    </Link>
                );
            })}
        </nav>
    );
};
