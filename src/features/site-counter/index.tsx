"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { STAFF_COOKIE } from "@/shared/config/hosts";
import { useCookieConsent } from "@/shared/lib/cookie-consent";
import { useCollections } from "@/shared/store/use-collections";

interface SiteEvent {
    kind: "pageview" | "form_start" | "collection_add";
    path: string;
    value?: string;
    ref?: string;
    utmSource?: string;
    utmCampaign?: string;
}

const isStaff = () => document.cookie.includes(`${STAFF_COOKIE}=`);

const send = (event: SiteEvent) => {
    if (isStaff()) return;
    // Счётчик не должен мешать сайту: ошибки молча пропускаем
    fetch(`${process.env.NEXT_PUBLIC_API_HOST}/site-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
        credentials: "include",
        keepalive: true,
    }).catch(() => undefined);
};

const channelIdsOf = (state: ReturnType<typeof useCollections.getState>) =>
    new Set(state.collections.flatMap((collection) => collection.channelIds));

/**
 * Собственный счётчик сайта: просмотры страниц, начало заполнения заявки,
 * добавление канала в подборку. Cookie не ставит; при отказе от cookie молчит.
 */
export const SiteCounter = () => {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const consent = useCookieConsent();
    const enabled = consent === "none" || consent === "accepted";
    const lastPath = useRef<string | null>(null);

    useEffect(() => {
        if (!enabled || lastPath.current === pathname) return;
        const isFirst = lastPath.current === null;
        lastPath.current = pathname;

        send({
            kind: "pageview",
            path: pathname,
            // Источник важен только при входе на сайт
            ...(isFirst && {
                ref: document.referrer.slice(0, 500) || undefined,
                utmSource:
                    searchParams.get("utm_source")?.slice(0, 100) || undefined,
                utmCampaign:
                    searchParams.get("utm_campaign")?.slice(0, 100) || undefined,
            }),
        });
    }, [enabled, pathname, searchParams]);

    useEffect(() => {
        if (!enabled) return;
        let isStarted = false;

        const onFocus = (event: FocusEvent) => {
            const form = (event.target as HTMLElement | null)?.closest?.("form");
            if (isStarted || !form?.querySelector('input[type="tel"]')) return;
            isStarted = true;
            send({ kind: "form_start", path: pathname });
        };

        document.addEventListener("focusin", onFocus);
        return () => document.removeEventListener("focusin", onFocus);
    }, [enabled, pathname]);

    useEffect(() => {
        if (!enabled) return;

        return useCollections.subscribe((state, previous) => {
            // Состояние только что поднялось из браузера, это не действие посетителя
            if (!useCollections.persist.hasHydrated()) return;
            const known = channelIdsOf(previous);
            channelIdsOf(state).forEach((id) => {
                if (known.has(id)) return;
                send({
                    kind: "collection_add",
                    path: pathname,
                    value: String(id),
                });
            });
        });
    }, [enabled, pathname]);

    return null;
};
