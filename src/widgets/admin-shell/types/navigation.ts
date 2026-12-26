import type { LucideIcon } from "lucide-react";
import type { AdminRole } from "@/shared/types";

/** Пункт навигации админки: верхнее меню или боковая панель. */
export interface NavItem {
    icon: LucideIcon;
    name: string;
    href: string;
    /** Кому виден пункт. */
    roles: AdminRole[];
    /** Другие разделы, при которых пункт тоже активен. */
    additionalHrefs?: string[];
    /** Вложенные страницы, которые относятся к другому пункту. */
    excludeHrefs?: string[];
}
