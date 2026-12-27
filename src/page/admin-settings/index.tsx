"use client";

import { useState } from "react";
import { crmApi, useCrmAction } from "@/entities/crm";
import { ROLES_OPTION } from "@/page/admin-roles/config/roles-option";
import {
    AdminButton,
    AdminField,
    AdminFormError,
    AdminInput,
    AdminPageHeader,
    AdminSectionCard,
} from "@/shared/admin";
import { getErrorMessage } from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { SettingsTabs } from "@/widgets/settings-tabs";
import { AccountSessions } from "./account-sessions";
import { LoginJournal } from "./login-journal";

const MIN_PASSWORD = 10;
const EMPTY = { password: "", newPassword: "", repeat: "" };

export const AdminSettings = () => {
    const { data: profile } = useAdminProfile();
    const [form, setForm] = useState(EMPTY);
    const [formError, setFormError] = useState<string | null>(null);

    const change = useCrmAction(crmApi.changePassword, {
        success: "Пароль изменён",
        silentError: true,
        onDone: () => setForm(EMPTY),
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (form.newPassword.length < MIN_PASSWORD) {
            return setFormError(
                `Новый пароль: минимум ${MIN_PASSWORD} символов`,
            );
        }
        if (form.newPassword !== form.repeat) {
            return setFormError("Новый пароль и повтор не совпадают");
        }
        setFormError(null);
        change.mutate({
            password: form.password,
            newPassword: form.newPassword,
        });
    };

    const field = (key: keyof typeof EMPTY, autoComplete: string) => ({
        type: "password",
        required: true,
        autoComplete,
        value: form[key],
        onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
            setForm({ ...form, [key]: event.target.value }),
    });

    const error = formError ?? getErrorMessage(change.error);
    const role = ROLES_OPTION.find((item) => item.value === profile?.type);

    return (
        <div>
            <AdminPageHeader title="Настройки" />
            <SettingsTabs />

            <div className="grid items-start gap-4 xl:grid-cols-2">
                <AdminSectionCard title="Мой аккаунт">
                    <dl className="text-[15px]">
                        {[
                            ["Имя", profile?.name],
                            ["Почта для входа", profile?.email],
                            ["Роль", role?.label],
                        ].map(([label, value]) => (
                            <div
                                key={String(label)}
                                className="flex justify-between gap-6 border-b border-line-soft py-3 last:border-0"
                            >
                                <dt className="text-muted">{label}</dt>
                                <dd className="font-medium break-all">
                                    {value ?? "—"}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </AdminSectionCard>

                <AdminSectionCard title="Сменить пароль">
                    <form className="grid gap-4" onSubmit={submit}>
                        {error && <AdminFormError error={error} />}
                        <AdminField label="Текущий пароль">
                            <AdminInput
                                {...field("password", "current-password")}
                            />
                        </AdminField>
                        <AdminField label="Новый пароль" hint={`Минимум ${MIN_PASSWORD} символов. Остальные ваши входы закроются.`}>
                            <AdminInput
                                {...field("newPassword", "new-password")}
                            />
                        </AdminField>
                        <AdminField label="Новый пароль ещё раз">
                            <AdminInput {...field("repeat", "new-password")} />
                        </AdminField>
                        <AdminButton
                            type="submit"
                            className="justify-self-start"
                            loading={change.isPending}
                        >
                            Сменить пароль
                        </AdminButton>
                    </form>
                </AdminSectionCard>

                <AccountSessions />
                {profile?.type === "founder" && <LoginJournal />}
            </div>
        </div>
    );
};
