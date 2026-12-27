"use client";

import { useLoginEvents, type LoginEvent } from "@/entities/admin-session";
import { format } from "@/entities/crm";
import { AdminBadge, AdminModal, type AdminBadgeTone } from "@/shared/admin";

const KINDS: Record<
    LoginEvent["kind"],
    { label: string; tone: AdminBadgeTone }
> = {
    success: { label: "Вход", tone: "positive" },
    logout: { label: "Выход", tone: "muted" },
    password_failed: { label: "Неверный пароль", tone: "danger" },
    code_failed: { label: "Неверный код", tone: "danger" },
};

/** Последние входы и неудачные попытки всех сотрудников. */
export const LoginJournal = ({ onClose }: { onClose: () => void }) => {
    const { data: events, isLoading } = useLoginEvents();

    return (
        <AdminModal
            isOpen
            title="Журнал входов"
            showConfirmButton={false}
            onConfirm={onClose}
            onClose={onClose}
        >
            <p className="text-[15px] text-muted">
                {isLoading
                    ? "Загружаем…"
                    : events?.length
                      ? "Последние 100 событий. Чужие попытки подобрать пароль тоже видны здесь."
                      : "Записей пока нет."}
            </p>
            <ul>
                {events?.map((event) => (
                    <li
                        key={event.id}
                        className="flex items-center justify-between gap-4 border-b border-line-soft py-3 last:border-0"
                    >
                        <div className="min-w-0 text-[15px]">
                            <p className="font-medium break-all">
                                {event.email}
                            </p>
                            <small className="block text-xs break-words text-muted">
                                {format.moment(event.createdAt)}, {event.device}
                                , {event.ip}
                            </small>
                        </div>
                        <AdminBadge tone={KINDS[event.kind].tone}>
                            {KINDS[event.kind].label}
                        </AdminBadge>
                    </li>
                ))}
            </ul>
        </AdminModal>
    );
};
