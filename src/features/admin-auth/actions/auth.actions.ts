'use server'

import { cookies, headers } from 'next/headers'
import { STAFF_COOKIE } from '@/shared/config/hosts'

const WEEK = 60 * 60 * 24 * 7

export async function setAuthCookie(token: string) {
    if (!token) {
        return { success: false, error: "Токен не получен от сервера" }
    }

    const cookieStore = await cookies()
    const host = (await headers()).get('host') ?? ''
    const secure = process.env.NODE_ENV === 'production'

    cookieStore.set('accessToken', token, {
        httpOnly: true,
        secure,
        path: '/',
        maxAge: WEEK,
        sameSite: 'lax'
    })

    // Метка на весь домен: счётчик сайта не считает визиты сотрудников
    cookieStore.set(STAFF_COOKIE, '1', {
        secure,
        path: '/',
        maxAge: WEEK * 52,
        sameSite: 'lax',
        ...(host.endsWith('sway-media.ru') && { domain: 'sway-media.ru' })
    })

    return { success: true }
}
