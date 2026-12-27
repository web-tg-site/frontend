import type { NavItem } from "../types";

const isInside = (pathname: string, href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

/** Активен ли пункт меню: сам раздел, его вложенные страницы и связанные разделы. */
export const isNavItemActive = (item: NavItem, pathname: string): boolean => {
    if (item.href === "/admin") return pathname === "/admin";
    if (item.excludeHrefs?.some((href) => isInside(pathname, href)))
        return false;

    return [item.href, ...(item.additionalHrefs ?? [])].some((href) =>
        isInside(pathname, href),
    );
};
