"use client";

import { useState } from "react";
import { staffApi, useStaffAction } from "@/entities/staff";
import { AdminField, AdminInput, AdminModal } from "@/shared/admin";
import { getErrorMessage } from "@/shared/utils";

export const AccountNamePanel = ({
    name,
    onClose,
}: {
    name: string;
    onClose: () => void;
}) => {
    const [value, setValue] = useState(name);
    const [formError, setFormError] = useState<string | null>(null);
    const save = useStaffAction(staffApi.updateProfile, {
        success: "Имя сохранено",
        onDone: onClose,
    });

    const submit = () => {
        const next = value.trim();
        if (next.length < 2) return setFormError("Имя: минимум 2 символа");
        setFormError(null);
        save.mutate({ name: next });
    };

    return (
        <AdminModal
            isOpen
            title="Имя"
            error={formError ?? getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    submit();
                }}
            >
                <AdminField label="Как вас зовут">
                    <AdminInput
                        autoFocus
                        autoComplete="name"
                        maxLength={100}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    />
                </AdminField>
            </form>
        </AdminModal>
    );
};
