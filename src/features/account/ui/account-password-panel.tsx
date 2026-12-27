"use client";

import { useState } from "react";
import { staffApi, useStaffAction } from "@/entities/staff";
import { AdminField, AdminInput, AdminModal } from "@/shared/admin";
import { MIN_PASSWORD } from "@/shared/config/password";
import { getErrorMessage } from "@/shared/utils";

const EMPTY = { password: "", newPassword: "", repeat: "" };

export const AccountPasswordPanel = ({ onClose }: { onClose: () => void }) => {
    const [form, setForm] = useState(EMPTY);
    const [formError, setFormError] = useState<string | null>(null);
    const change = useStaffAction(staffApi.changePassword, {
        success: "Пароль изменён. Остальные входы закрыты",
        onDone: onClose,
    });

    const submit = () => {
        if (!form.password) return setFormError("Введите текущий пароль");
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
        autoComplete,
        value: form[key],
        onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
            setForm({ ...form, [key]: event.target.value }),
    });

    return (
        <AdminModal
            isOpen
            title="Сменить пароль"
            error={formError ?? getErrorMessage(change.error)}
            loading={change.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <form
                className="grid gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    submit();
                }}
            >
                <AdminField label="Текущий пароль">
                    <AdminInput
                        autoFocus
                        {...field("password", "current-password")}
                    />
                </AdminField>
                <AdminField
                    label="Новый пароль"
                    hint={`Минимум ${MIN_PASSWORD} символов. Остальные ваши входы закроются.`}
                >
                    <AdminInput {...field("newPassword", "new-password")} />
                </AdminField>
                <AdminField label="Новый пароль ещё раз">
                    <AdminInput {...field("repeat", "new-password")} />
                </AdminField>
                <button type="submit" hidden />
            </form>
        </AdminModal>
    );
};
