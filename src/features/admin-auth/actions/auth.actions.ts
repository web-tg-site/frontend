'use server'

import { cookies, headers } from 'next/headers'
import { STAFF_COOKIE } from '@/shared/config/hosts'

const YEAR = 60 * 60 * 24 * 365

/** Метка на весь домен: счётчик сайта не считает визиты сотрудников. */
export async function markStaff() {
    const cookieStore = await cookies()
    const host = (await headers()).get('host') ?? ''

    cookieStore.set(STAFF_COOKIE, '1', {
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: YEAR,
        sameSite: 'lax',
        ...(host.endsWith('sway-media.ru') && { domain: 'sway-media.ru' })
    })
}
