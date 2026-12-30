/** Разделы, где вкладки — отдельные адреса: шапка с вкладками не перерисовывается. */
const TABBED_ROUTE_GROUPS: Record<string, string[]> = {
    catalog: [
        "/admin/channels",
        "/admin/category",
        "/admin/hero",
        "/admin/map",
        "/admin/catalog",
        "/admin/category-check",
    ],
    finance: [
        "/admin/finance",
        "/admin/finance/report",
        "/admin/finance/items",
        "/admin/finance/debts",
    ],
    settings: ["/admin/settings", "/admin/roles", "/admin/finance/settings"],
};

/** Ключ анимации появления страницы: общий для вкладок одного раздела, иначе адрес. */
export const getPageTransitionKey = (pathname: string): string =>
    Object.keys(TABBED_ROUTE_GROUPS).find((key) =>
        TABBED_ROUTE_GROUPS[key].includes(pathname),
    ) ?? pathname;
