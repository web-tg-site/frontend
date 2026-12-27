"use client";

import { useEffect, useState } from "react";
import { sessionApi, type CodeChallenge } from "@/entities/admin-session";
import {
    AdminButton,
    AdminFormError,
    AdminInlineButton,
    AdminInput,
} from "@/shared/admin";
import { getErrorMessage } from "@/shared/utils";

const CODE_LENGTH = 6;

interface CodeFormProps {
    challenge: CodeChallenge;
    submitText: string;
    cancelText: string;
    onSubmit: (data: { challengeId: string; code: string }) => Promise<void>;
    onCancel: () => void;
}

/** Ввод кода из письма: сам отправляется на шестой цифре. */
export const CodeForm = ({
    challenge,
    submitText,
    cancelText,
    onSubmit,
    onCancel,
}: CodeFormProps) => {
    const [code, setCode] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(challenge.resendIn);

    useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
        return () => clearTimeout(timer);
    }, [secondsLeft]);

    const submit = async (value: string) => {
        if (pending) return;
        if (value.length < CODE_LENGTH) {
            return setError("Введите 6 цифр из письма");
        }
        setPending(true);
        setError(null);
        try {
            await onSubmit({ challengeId: challenge.challengeId, code: value });
        } catch (e) {
            setError(getErrorMessage(e));
            setCode("");
            setPending(false);
        }
    };

    const resend = async () => {
        setError(null);
        setCode("");
        try {
            const { resendIn } = await sessionApi.resendCode(
                challenge.challengeId,
            );
            setSecondsLeft(resendIn);
        } catch (e) {
            setError(getErrorMessage(e));
        }
    };

    return (
        <form
            className="grid gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                void submit(code);
            }}
        >
            <p className="text-[15px] text-muted">
                Отправили код на{" "}
                <span className="font-medium break-all text-ink">
                    {challenge.email}
                </span>
                . Он действует 5&nbsp;минут. Если письма нет, проверьте «Спам».
            </p>

            {error && <AdminFormError error={error} />}

            <AdminInput
                autoFocus
                aria-label="Код из письма"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                className="text-center text-[28px] font-semibold tracking-[0.3em] tabular-nums lg:text-[32px]"
                value={code}
                readOnly={pending}
                onChange={(event) => {
                    const value = event.target.value
                        .replace(/\D/g, "")
                        .slice(0, CODE_LENGTH);
                    setCode(value);
                    if (value.length === CODE_LENGTH && value !== code) {
                        void submit(value);
                    }
                }}
            />

            <AdminButton
                type="submit"
                className="min-h-[52px] w-full"
                loading={pending}
            >
                {submitText}
            </AdminButton>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
                <AdminInlineButton className="text-[13px]" onClick={onCancel}>
                    {cancelText}
                </AdminInlineButton>
                {secondsLeft > 0 ? (
                    <span className="tabular-nums">
                        Новый код через {secondsLeft} с
                    </span>
                ) : (
                    <AdminInlineButton className="text-[13px]" onClick={resend}>
                        Прислать новый код
                    </AdminInlineButton>
                )}
            </div>
        </form>
    );
};
