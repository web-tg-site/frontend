"use client"

import { SwayLogo, AdminFormError, AdminButton, AdminInput } from "@/shared/admin"
import { useState } from "react"
import { useForm, SubmitHandler } from "react-hook-form"
import { useGoogleReCaptcha } from "react-google-recaptcha-v3"
import { AxiosError } from "axios"
import { useRouter } from "next/navigation"

import { GoogleRecaptchaProvider } from "@/shared/providers"
import { LoginFormData } from "../types/login-form-data"
import { sendAuth } from "../api/send-auth"
import { setAuthCookie } from "../actions/auth.actions"

const AdminAuthContent = () => {
    const { executeRecaptcha } = useGoogleReCaptcha()
    const router = useRouter()
    
    // ✅ Используем useState для серверных ошибок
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
            const response = await sendAuth(data)
            
            // Проверяем токен
            if (!response?.access_token) {
                throw new Error("Токен не получен от сервера")
            }
            const cookieResult = await setAuthCookie(response.access_token)

            if (cookieResult?.success) {
                router.push("/admin")
            } else {
                throw new Error(cookieResult?.error || "Ошибка сохранения сессии")
            }

        } catch (error) {

            let errorMessage = "Произошла неизвестная ошибка"

            if (error instanceof AxiosError) {
                
                const backendMessage = error.response?.data?.message

                if (Array.isArray(backendMessage)) {
                    errorMessage = backendMessage[0]
                } else if (typeof backendMessage === 'string') {
                    errorMessage = backendMessage
                } else {
                    errorMessage = "Ошибка сервера. Попробуйте позже."
                }
            } else if (error instanceof Error) {
                errorMessage = error.message
            }

            // ✅ Устанавливаем ошибку через useState
            setServerError(errorMessage)
        }
    }

    return (
        <div className="grid min-h-screen bg-card lg:grid-cols-[minmax(420px,0.9fr)_minmax(480px,1.1fr)]">
            <section className="flex w-full max-w-[620px] flex-col justify-center gap-12 px-[clamp(24px,7vw,96px)] py-12">
                <SwayLogo className="h-9 self-start text-ink" />

                <div>
                    <h1 className="text-[clamp(38px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.05em] text-ink">
                        Вход в систему
                    </h1>
                    <p className="mt-5 max-w-[430px] text-muted">
                        Управление SWAY Media. Доступ выдаёт администратор.
                    </p>
                </div>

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
                        Войти
                    </AdminButton>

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

export const AdminAuth = () => {
    return (
        <GoogleRecaptchaProvider>
            <AdminAuthContent />
        </GoogleRecaptchaProvider>
    )
}