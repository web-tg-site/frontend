"use client";

import { useState } from "react";
import { useSessions } from "@/entities/admin-session";
import { ROLES } from "@/entities/staff";
import { AdminLoading } from "@/shared/admin";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { AccountAvatar } from "./account-avatar";
import { AccountEmailPanel } from "./account-email-panel";
import { AccountNamePanel } from "./account-name-panel";
import { AccountPasswordPanel } from "./account-password-panel";
import { AccountRow } from "./account-row";
import { AccountSessionsPanel } from "./account-sessions-panel";

type Panel = "name" | "email" | "password" | "sessions";

/** Свой профиль: на экране только значения, правка открывается в окне. */
export const AccountSettings = () => {
    const { data: profile } = useAdminProfile();
    const { data: sessions = [] } = useSessions();
    const [panel, setPanel] = useState<Panel | null>(null);
    const close = () => setPanel(null);

    if (!profile) return <AdminLoading />;

    return (
        <section className="max-w-[680px] rounded-card bg-card p-6 shadow-card">
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                <AccountAvatar profile={profile} />
                <div className="min-w-0">
                    <h2 className="truncate text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">
                        {profile.name}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-muted">
                        {ROLES[profile.type].label}
                    </p>
                    <p className="mt-2 text-[13px] text-muted">
                        Нажмите на фото, чтобы заменить его
                    </p>
                </div>
            </div>

            <ul className="mt-5 divide-y divide-line-soft overflow-hidden rounded-[16px] bg-surface-2/60">
                <AccountRow
                    label="Имя"
                    value={profile.name}
                    onEdit={() => setPanel("name")}
                />
                <AccountRow
                    label="Почта"
                    value={profile.email}
                    onEdit={() => setPanel("email")}
                />
                <AccountRow
                    label="Пароль"
                    value={<span className="tracking-[0.2em]">••••••••</span>}
                    action="Сменить"
                    onEdit={() => setPanel("password")}
                />
                <AccountRow
                    label="Входы"
                    value={
                        sessions.length ? `Открыто: ${sessions.length}` : "—"
                    }
                    action="Показать"
                    onEdit={() => setPanel("sessions")}
                />
            </ul>

            {panel === "name" && (
                <AccountNamePanel name={profile.name} onClose={close} />
            )}
            {panel === "email" && <AccountEmailPanel onClose={close} />}
            {panel === "password" && <AccountPasswordPanel onClose={close} />}
            {panel === "sessions" && (
                <AccountSessionsPanel sessions={sessions} onClose={close} />
            )}
        </section>
    );
};
