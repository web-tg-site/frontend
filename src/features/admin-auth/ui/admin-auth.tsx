"use client"

import { SwayLogo, AdminFormError, AdminButton, AdminInlineButton, AdminInput } from "@/shared/admin"
import { useState } from "react"
import { useForm, SubmitHandler } from "react-hook-form"
import { useGoogleReCaptcha } from "react-google-recaptcha-v3"

import { GoogleRecaptchaProvider } from "@/shared/providers"
import { LoginFormData } from "../types/login-form-data"
import { sessionApi, type CodeChallenge } from "@/entities/admin-session"
import { CodeForm } from "@/features/code-form"
import { PasswordResetForm } from "@/features/password-reset"
import { getErrorMessage } from "@/shared/utils"
import { markStaff } from "../actions/auth.actions"

interface AdminAuthProps {
    /** Открыть сразу «Забыли пароль?»: сюда ведут кнопки из писем. */
    startWithReset?: boolean
}

const openAdmin = async () => {
    // Метка нужна только счётчику: её сбой не должен мешать входу
    await markStaff().catch(() => undefined)
    // Полная загрузка: данные прошлого входа не остаются в памяти страницы
    window.location.href = "/admin"
}

const AdminAuthContent = ({ startWithReset = false }: AdminAuthProps) => {
    const { executeRecaptcha } = useGoogleReCaptcha()
    const [challenge, setChallenge] = useState<CodeChallenge | null>(null)
    const [isReset, setIsReset] = useState(startWithReset)
    const [serverError, setServerError] = useState<string | null>(null)
    
    const { 
        register, 
        handleSubmit, 
        formState: { errors, isSubmitting } 
    } = useForm<LoginFormData>()

    const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
        
        // Очищаем предыдущую ошибку
        setServerError(null)

        try {
            if (!executeRecaptcha) {
                throw new Error("Защита не готова. Обновите страницу.")
            }

            const recaptchaToken = await executeRecaptcha("admin_login")

            if (!recaptchaToken) {
                throw new Error("Не удалось получить токен защиты")
            }
            const checkResponse = await fetch('/api/check-captcha', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: recaptchaToken })
            })

            if (!checkResponse.ok) {
                throw new Error("Проверка безопасности не пройдена")
            }
            setChallenge(await sessionApi.login(data))

        } catch (error) {
            setServerError(getErrorMessage(error))
        }
    }

    return (
        <div className="grid min-h-screen bg-card lg:grid-cols-[minmax(420px,0.9fr)_minmax(480px,1.1fr)]">
            <section className="flex w-full max-w-[620px] flex-col justify-center gap-12 px-[clamp(24px,7vw,96px)] py-12">
                <SwayLogo className="h-9 self-start text-ink" />

                <div>
                    <h1 className="text-[clamp(38px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.05em] text-ink">
                        {isReset ? "Новый пароль" : challenge ? "Код из письма" : "Вход в систему"}
                    </h1>
                    {!challenge && !isReset && (
                        <p className="mt-5 max-w-[430px] text-muted">
                            Управление SWAY Media. Доступ выдаёт администратор.
                        </p>
                    )}
                </div>

                {isReset ? (
                    <PasswordResetForm
                        onSuccess={openAdmin}
                        onCancel={() => setIsReset(false)}
                    />
                ) : challenge ? (
                    <CodeForm
                        challenge={challenge}
                        submitText="Войти"
                        cancelText="Другой аккаунт"
                        onCancel={() => setChallenge(null)}
                        onSubmit={async (data) => {
                            await sessionApi.verifyLogin(data)
                            await openAdmin()
                        }}
                    />
                ) : (
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        handleSubmit(onSubmit)(e)
                    }}
                >
                    {serverError && (
                        <div className="mb-4">
                            <AdminFormError error={serverError} />
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 mb-5">
                        <AdminInput
                            type="email"
                            autoComplete="username"
                            placeholder="Email"
                            error={errors.email?.message}
                            disabled={isSubmitting}
                            {...register("email", { 
                                required: "Введите Email",
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: "Некорректный формат Email"
                                }
                            })}
                        />

                        <AdminInput 
                            type="password"
                            autoComplete="current-password"
                            placeholder="Пароль"
                            error={errors.password?.message}
                            disabled={isSubmitting}
                            {...register("password", { required: "Введите пароль" })}
                        />
                    </div>

                    <AdminButton 
                        type="submit" 
                        className="mb-4 min-h-[52px] w-full"
                        loading={isSubmitting}
                    >
                        Получить код
                    </AdminButton>

                    <div className="mb-4 text-[13px] text-muted">
                        <AdminInlineButton
                            className="text-[13px]"
                            onClick={() => {
                                setServerError(null)
                                setIsReset(true)
                            }}
                        >
                            Забыли пароль?
                        </AdminInlineButton>
                    </div>

                    <p className="text-[11px] text-muted leading-tight">
                        This site is protected by reCAPTCHA and the Google{' '}
                        <a 
                            href="https://policies.google.com/privacy" 
                            className="hover:text-muted transition-colors" 
                            target="_blank" 
                            rel="noreferrer"
                        >
                            Privacy Policy
                        </a> and{' '}
                        <a 
                            href="https://policies.google.com/terms" 
                            className="hover:text-muted transition-colors" 
                            target="_blank" 
                            rel="noreferrer"
                        >
                            Terms of Service
                        </a> apply.
                    </p>
                </form>
                )}
            </section>

            <aside className="auth-visual hidden lg:block" aria-hidden="true">
                <div className="auth-motion">
                    <i className="auth-motion__halo auth-motion__halo--outer" />
                    <i className="auth-motion__halo auth-motion__halo--inner" />
                    <i className="auth-motion__core" />
                    <i className="auth-motion__signal" />
                </div>
            </aside>
        </div>
    )
}

export const AdminAuth = (props: AdminAuthProps) => {
    return (
        <GoogleRecaptchaProvider>
            <AdminAuthContent {...props} />
        </GoogleRecaptchaProvider>
    )
}