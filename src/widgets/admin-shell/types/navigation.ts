import type { LucideIcon } from "lucide-react";
import type { AdminAccess } from "@/shared/types";

/** Пункт навигации админки: верхнее меню или боковая панель. */
export interface NavItem {
    icon: LucideIcon;
    name: string;
    href: string;
    /** Какой доступ нужен; без него пункт виден всем. */
    access?: AdminAccess;
    /** У кого есть этот доступ, тем пункт не нужен. */
    hiddenFor?: AdminAccess;
    /** Другие разделы, при которых пункт тоже активен. */
    additionalHrefs?: string[];
    /** Вложенные страницы, которые относятся к другому пункту. */
    excludeHrefs?: string[];
}
