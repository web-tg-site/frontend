import type { NavItem } from "./navigation";

export interface AdminNavProps {
    items: NavItem[];
    pathname: string;
    loading?: boolean;
}
