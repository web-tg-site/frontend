"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useScrollActiveIntoView } from "@/shared/lib/use-scroll-active-into-view";
import { cn } from "@/shared/utils";
import { AdminSlidingPill } from "./admin-sliding-pill";

export interface AdminNavTab {
    href: string;
    label: string;
}

interface AdminNavTabsProps {
    tabs: readonly AdminNavTab[];
    "aria-label": string;
    /** RU: Общий id подложки: одинаковый у вкладок раздела, чтобы она переезжала между страницами. */
    layoutId: string;
    className?: string;
}

/**
 * RU: Вкладки-ссылки раздела (каждая — свой адрес): та же капсула и переезжающая
 * RU: подложка, что у верхнего меню и AdminSegmentedControl. Подложка едет сразу
 * RU: по клику, пока страница ещё грузится.
 * EN: Route-based section tabs with the shared sliding pill and optimistic selection.
 */
export const AdminNavTabs = ({
    tabs,
    "aria-label": ariaLabel,
    layoutId,
    className,
}: AdminNavTabsProps) => {
    const pathname = usePathname();
    // RU: Ссылка, по которой кликнули, — активна, пока адрес не сменился.
    const [pending, setPending] = useState<{ from: string; to: string } | null>(
        null,
    );
    const shown = pending && pending.from === pathname ? pending.to : pathname;

    const trackRef = useScrollActiveIntoView<HTMLElement>(
        '[aria-current="page"]',
        shown,
    );

    return (
        <nav
            ref={trackRef}
            aria-label={ariaLabel}
            className={cn(
                "no-scrollbar relative flex w-fit max-w-full flex-none gap-0.5 overflow-x-auto rounded-full bg-card p-[5px] shadow-card",
                className,
            )}
        >
            {tabs.map((tab) => {
                const isActive = shown === tab.href;

                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        scroll={false}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => {
                            if (!isActive) {
                                setPending({ from: pathname, to: tab.href });
                            }
                        }}
                        className={cn(
                            "relative z-[1] flex h-[34px] flex-none items-center rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition-colors duration-300 ease-soft",
                            isActive
                                ? "text-on-ink"
                                : "text-muted hover:text-ink",
                        )}
                    >
                        {isActive && <AdminSlidingPill layoutId={layoutId} />}
                        {tab.label}
                    </Link>
                );
            })}
        </nav>
    );
};
