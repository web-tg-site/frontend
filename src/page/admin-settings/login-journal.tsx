"use client";

import {
    useLoginEvents,
    type LoginEvent,
} from "@/entities/admin-session";
import { format } from "@/entities/crm";
import {
    AdminBadge,
    AdminSectionCard,
    type AdminBadgeTone,
} from "@/shared/admin";

const KINDS: Record<
    LoginEvent["kind"],
    { label: string; tone: AdminBadgeTone }
> = {
    success: { label: "Вход", tone: "positive" },
    logout: { label: "Выход", tone: "muted" },
    password_failed: { label: "Неверный пароль", tone: "danger" },
    code_failed: { label: "Неверный код", tone: "danger" },
};

/** Последние входы и неудачные попытки всех сотрудников. Для основателя. */
export const LoginJournal = () => {
    const { data: events = [], isLoading } = useLoginEvents(true);

    return (
        <AdminSectionCard
            title="Журнал входов"
            description="Последние 100 событий по всем сотрудникам. Чужие попытки подобрать пароль тоже видны здесь."
        >
            {!isLoading && events.length === 0 && (
                <p className="text-[15px] text-muted">Записей пока нет.</p>
            )}
            <ul className="custom-scrollbar max-h-[420px] overflow-y-auto pr-2">
                {events.map((event) => (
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
        </AdminSectionCard>
    );
};
