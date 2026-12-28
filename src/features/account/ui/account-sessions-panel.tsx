"use client";

import { useCloseSession, type AdminSession } from "@/entities/admin-session";
import { format } from "@/entities/crm";
import { AdminBadge, AdminButton, AdminModal } from "@/shared/admin";

/** Где сейчас открыт мой аккаунт. */
export const AccountSessionsPanel = ({
    sessions,
    onClose,
}: {
    sessions: AdminSession[];
    onClose: () => void;
}) => {
    const close = useCloseSession();

    return (
        <AdminModal
            isOpen
            title="Где вы вошли"
            showConfirmButton={false}
            onConfirm={onClose}
            onClose={onClose}
        >
            <p className="text-[15px] text-muted">
                Если не заходить 3 недели, вход закроется сам. Незнакомое
                устройство закройте сразу и смените пароль.
            </p>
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
            {sessions.length > 1 && (
                <AdminButton
                    variant="secondary"
                    className="justify-self-start"
                    disabled={close.isPending}
                    onClick={() => close.mutate(undefined)}
                >
                    Закрыть остальные
                </AdminButton>
            )}
        </AdminModal>
    );
};
