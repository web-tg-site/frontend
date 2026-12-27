"use client";

import { useCloseSession, useSessions } from "@/entities/admin-session";
import { format } from "@/entities/crm";
import { AdminBadge, AdminButton, AdminSectionCard } from "@/shared/admin";

/** Где сейчас открыт мой аккаунт. */
export const AccountSessions = () => {
    const { data: sessions = [], isLoading } = useSessions();
    const close = useCloseSession();

    return (
        <AdminSectionCard
            title="Где вы вошли"
            description="Вход сам закрывается через 12 часов. Незнакомое устройство закройте сразу и смените пароль."
            actions={
                sessions.length > 1 && (
                    <AdminButton
                        variant="secondary"
                        disabled={close.isPending}
                        onClick={() => close.mutate(undefined)}
                    >
                        Закрыть остальные
                    </AdminButton>
                )
            }
        >
            {isLoading && <p className="text-[15px] text-muted">Загружаем…</p>}
            <ul>
                {sessions.map((session) => (
                    <li
                        key={session.id}
                        className="flex items-center justify-between gap-4 border-b border-line-soft py-3 last:border-0"
                    >
                        <div className="min-w-0 text-[15px]">
                            <p className="font-medium">{session.device}</p>
                            <small className="block text-xs break-words text-muted">
                                {session.ip}, вход{" "}
                                {format.moment(session.createdAt)}
                            </small>
                        </div>
                        {session.current ? (
                            <AdminBadge tone="positive">Это вы</AdminBadge>
                        ) : (
                            <AdminButton
                                variant="secondary"
                                disabled={close.isPending}
                                onClick={() => close.mutate(session.id)}
                            >
                                Закрыть
                            </AdminButton>
                        )}
                    </li>
                ))}
            </ul>
        </AdminSectionCard>
    );
};
