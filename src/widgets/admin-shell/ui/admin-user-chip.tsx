import Link from "next/link";
import { AdminAvatar } from "@/shared/admin";
import type { AdminUserChipProps } from "../types";

/**
 * RU: Карточка пользователя в шапке: инициал, имя, почта.
 * RU: Ведёт в настройки аккаунта.
 * EN: Topbar user chip with photo or initial; links to account settings.
 */
export const AdminUserChip = ({
    name,
    email,
    photo,
    loading,
}: AdminUserChipProps) => {
    if (loading) {
        return (
            <div className="flex items-center gap-2.5 rounded-full bg-card py-[5px] pr-4 pl-[5px] shadow-card">
                <span className="h-8 w-8 animate-pulse rounded-full bg-surface-2" />
                <span className="h-3 w-20 animate-pulse rounded-md bg-surface-2" />
            </div>
        );
    }

    return (
        <Link
            href="/admin/settings"
            title="Мой аккаунт"
            className="flex items-center gap-2.5 rounded-full bg-card py-[5px] pr-4 pl-[5px] shadow-card transition duration-200 hover:shadow-press max-[1180px]:pr-[5px]"
        >
            <AdminAvatar
                photoUrl={photo}
                name={name}
                email={email}
                size={32}
                letters={1}
                accent
            />
            <span className="grid leading-[1.2] max-[1180px]:hidden">
                <b className="text-xs font-semibold text-ink">
                    {name || "Администратор"}
                </b>
                <small className="text-[10px] text-muted">
                    {email || "Администратор"}
                </small>
            </span>
        </Link>
    );
};
