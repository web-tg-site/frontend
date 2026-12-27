"use client";

import { useState, type FormEvent } from "react";
import { sessionApi, type CodeChallenge } from "@/entities/admin-session";
import {
    AdminButton,
    AdminCodeInput,
    AdminFormError,
    AdminInlineButton,
    AdminInput,
} from "@/shared/admin";
import { MIN_PASSWORD } from "@/shared/config/password";
import { useCountdown } from "@/shared/lib/use-countdown";
import { getErrorMessage } from "@/shared/utils";

const CODE_LENGTH = 6;

interface PasswordResetFormProps {
    onSuccess: () => Promise<void>;
    onCancel: () => void;
}

/** «Забыли пароль?»: почта, затем код из письма вместе с новым паролем. */
export const PasswordResetForm = ({
    onSuccess,
    onCancel,
}: PasswordResetFormProps) => {
    const [email, setEmail] = useState("");
    const [challenge, setChallenge] = useState<CodeChallenge | null>(null);
    const [code, setCode] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const [secondsLeft, startCountdown] = useCountdown(0);

    const run = async (action: () => Promise<void>) => {
        if (pending) return;
        setPending(true);
        setError(null);
        try {
            await action();
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setPending(false);
        }
    };

    const requestCode = () =>
        run(async () => {
            const next = await sessionApi.requestReset(email.trim());
            setChallenge(next);
            setCode("");
            startCountdown(next.resendIn);
        });

    const savePassword = (challengeId: string) =>
        run(async () => {
            try {
                await sessionApi.resetPassword({
                    email: email.trim(),
                    challengeId,
                    code,
                    newPassword: password,
                });
            } catch (e) {
                setCode("");
                throw e;
            }
            await onSuccess();
        });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!challenge) {
            if (!email.trim()) return setError("Введите почту");
            return void requestCode();
        }
        if (code.length < CODE_LENGTH) {
            return setError("Введите 6 цифр из письма");
        }
        if (password.length < MIN_PASSWORD) {
            return setError(`Новый пароль: минимум ${MIN_PASSWORD} символов`);
        }
        void savePassword(challenge.challengeId);
    };

    return (
        <form className="grid gap-4" noValidate onSubmit={submit}>
            <p className="text-[15px] text-muted">
                {challenge ? (
                    <>
                        Если почта{" "}
                        <span className="font-medium break-all text-ink">
                            {challenge.email}
                        </span>{" "}
                        есть в админке, код уже на ней. Он действует
                        5&nbsp;минут. Если письма нет, проверьте «Спам».
                    </>
                ) : (
                    "Введите почту, с которой входите. Пришлём на неё код."
                )}
            </p>

            {error && <AdminFormError error={error} />}

            {challenge ? (
                <>
                    {/* Менеджер паролей сохранит новый пароль к этой почте */}
                    <input
                        type="email"
                        autoComplete="username"
                        value={email}
                        readOnly
                        hidden
                    />
                    <AdminCodeInput
                        autoFocus
                        label="Код из письма"
                        length={CODE_LENGTH}
                        value={code}
                        invalid={Boolean(error) && code.length < CODE_LENGTH}
                        readOnly={pending}
                        onChange={setCode}
                    />
                    <AdminInput
                        type="password"
                        autoComplete="new-password"
                        aria-label="Новый пароль"
                        placeholder={`Новый пароль, минимум ${MIN_PASSWORD} символов`}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />
                </>
            ) : (
                <AdminInput
                    autoFocus
                    type="email"
                    autoComplete="username"
                    aria-label="Почта"
                    placeholder="Email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
            )}

            <AdminButton
                type="submit"
                className="min-h-[52px] w-full"
                loading={pending}
            >
                {challenge ? "Сохранить и войти" : "Получить код"}
            </AdminButton>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
                <AdminInlineButton className="text-[13px]" onClick={onCancel}>
                    Вернуться ко входу
                </AdminInlineButton>
                {challenge &&
                    (secondsLeft > 0 ? (
                        <span className="tabular-nums">
                            Новый код через {secondsLeft} с
                        </span>
                    ) : (
                        <AdminInlineButton
                            className="text-[13px]"
                            onClick={requestCode}
                        >
                            Прислать новый код
                        </AdminInlineButton>
                    ))}
            </div>
        </form>
    );
};
