"use client";

import { AdminNavTabs } from "@/shared/admin";

const EDITOR_TABS = [
    { href: "/admin/channels", label: "Каналы" },
    { href: "/admin/category", label: "Категории" },
    { href: "/admin/hero", label: "Первый экран" },
    { href: "/admin/map", label: "Карта" },
];

const VIEWER_TABS = [
    { href: "/admin/catalog", label: "Каналы" },
    { href: "/admin/category-check", label: "Категории" },
];

/** Вкладки раздела «Каталог»: менеджеру доступен только просмотр каналов и категорий. */
export const CatalogTabs = ({ readOnly = false }: { readOnly?: boolean }) => (
    <AdminNavTabs
        tabs={readOnly ? VIEWER_TABS : EDITOR_TABS}
        aria-label="Разделы каталога"
        layoutId="catalog-tabs"
        className="mb-4"
    />
);
