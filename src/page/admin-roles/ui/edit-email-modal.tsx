"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminField, AdminInput, AdminModal } from "@/shared/admin";
import { useToast } from "@/shared/lib/toast";
import { getErrorMessage } from "@/shared/utils";
import { updateAdminEmail } from "../api/update-admin-email";
import type { AdminRoleUser } from "../types/admin-roles";

export const EditEmailModal = ({
    user,
    onClose,
}: {
    user: AdminRoleUser;
    onClose: () => void;
}) => {
    const [email, setEmail] = useState(user.email);
    const queryClient = useQueryClient();
    const toast = useToast();

    const save = useMutation({
        mutationFn: () => updateAdminEmail(user.id, email.trim()),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["Admin Table"] });
            queryClient.invalidateQueries({ queryKey: ["admin-profile"] });
            toast.success("Почта изменена");
            onClose();
        },
    });

    return (
        <AdminModal
            isOpen
            title="Почта для входа"
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={() => save.mutate()}
            onClose={onClose}
        >
            <AdminField
                label={user.name}
                hint="На эту почту приходит код для входа. Проверьте, что ящик рабочий: иначе человек не войдёт. Его открытые входы закроются."
            >
                <AdminInput
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};
