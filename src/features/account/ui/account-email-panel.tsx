"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { staffApi, useStaffAction } from "@/entities/staff";
import { CodeForm } from "@/features/code-form";
import { AdminField, AdminInput, AdminModal } from "@/shared/admin";
import { getErrorMessage } from "@/shared/utils";

/** Новая почта вступает в силу после кода, отправленного на неё. */
export const AccountEmailPanel = ({ onClose }: { onClose: () => void }) => {
    const [email, setEmail] = useState("");
    const request = useMutation({ mutationFn: staffApi.requestEmail });
    const verify = useStaffAction(staffApi.verifyEmail, {
        success: "Почта изменена. Теперь код приходит на неё",
        onDone: onClose,
    });
    const submit = () => request.mutate(email.trim());

    return (
        <AdminModal
            isOpen
            title="Почта для входа"
            error={getErrorMessage(request.error)}
            loading={request.isPending}
            confirmText="Получить код"
            showConfirmButton={!request.data}
            onConfirm={submit}
            onClose={onClose}
        >
            {request.data ? (
                <CodeForm
                    challenge={request.data}
                    submitText="Подтвердить почту"
                    cancelText="Другая почта"
                    onCancel={() => request.reset()}
                    onSubmit={async (data) => {
                        await verify.mutateAsync(data);
                    }}
                />
            ) : (
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                >
                    <AdminField
                        label="Новая почта"
                        hint="Отправим на неё код. Пока вы его не введёте, вход остаётся на старой почте."
                    >
                        <AdminInput
                            autoFocus
                            type="email"
                            autoComplete="email"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    </AdminField>
                </form>
            )}
        </AdminModal>
    );
};
