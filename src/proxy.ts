import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import type { AdminAccess, AdminResponse } from '@/shared/types'
import { CRM_HOST, IS_ADMIN_MOVED_TO_CRM, SITE_URL } from '@/shared/config/hosts'

const LOGIN_ROUTE = '/admin/auth'

// Какой доступ нужен разделу. Просмотр каталога открыт всем сотрудникам
const SECTION_ACCESS: { access: AdminAccess; paths: string[] }[] = [
    { access: 'leads', paths: ['/admin/leads'] },
    { access: 'deals', paths: ['/admin/deals', '/admin/clients'] },
    { access: 'finance', paths: ['/admin/finance'] },
    { access: 'analytics', paths: ['/admin/analytics'] },
    { access: 'catalog', paths: ['/admin/category', '/admin/channels', '/admin/hero', '/admin/map'] },
    { access: 'selections', paths: ['/admin/personal-selection'] }
]

const SUPERADMIN_ONLY = ['/admin/roles', '/admin/finance/debts']

const isInside = (path: string, sections: string[]) =>
    sections.some((section) => path === section || path.startsWith(`${section}/`))

export async function proxy(request: NextRequest) {
    const host = request.headers.get('host') ?? ''
    const isCrm = host === CRM_HOST
    const { pathname, search } = request.nextUrl
    const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname
    const isAdminSection = path === '/admin' || path.startsWith('/admin/')

    // Основной домен: админка переехала на поддомен
    if (IS_ADMIN_MOVED_TO_CRM && isAdminSection && `https://${host}` === SITE_URL) {
        return NextResponse.redirect(new URL(`${pathname}${search}`, `https://${CRM_HOST}`), 307)
    }

    // Поддомен: корень открывает админку, страницы сайта остаются на основном домене
    if (isCrm && path === '/') {
        return NextResponse.redirect(new URL('/admin', `https://${CRM_HOST}`), 307)
    }
    if (isCrm && !isAdminSection) {
        return NextResponse.redirect(new URL(`${pathname}${search}`, SITE_URL), 307)
    }
    if (!isAdminSection) {
        return NextResponse.next()
    }

    const origin = isCrm ? `https://${CRM_HOST}` : request.url
    const token = request.cookies.get('accessToken')?.value

    if (path === LOGIN_ROUTE) {
        // «Забыли пароль?» из письма открываем и тем, кто уже вошёл
        return token && !request.nextUrl.searchParams.has('reset')
            ? NextResponse.redirect(new URL('/admin', origin))
            : withoutIndexing(NextResponse.next())
    }

    const toLogin = () => {
        const response = NextResponse.redirect(new URL(LOGIN_ROUTE, origin))
        response.cookies.delete('accessToken')
        return response
    }

    if (!token) return toLogin()

    const apiHost = (process.env.NEXT_PUBLIC_API_HOST || 'http://localhost:3000').replace(/\/$/, '')
    let profile: AdminResponse

    try {
        const response = await fetch(`${apiHost}/admin/profile`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store'
        })
        // Сбой сервера — не повод разлогинивать: страница покажет ошибку сама
        if (response.status >= 500) return withoutIndexing(NextResponse.next())
        if (!response.ok) return toLogin()
        profile = await response.json()
    } catch {
        return withoutIndexing(NextResponse.next())
    }

    const isClosed =
        SECTION_ACCESS.some(({ access, paths }) => isInside(path, paths) && !profile.access.includes(access)) ||
        (profile.type !== 'founder' && isInside(path, SUPERADMIN_ONLY))

    if (isClosed) {
        return NextResponse.redirect(new URL('/admin', origin))
    }

    return withoutIndexing(NextResponse.next())
}

function withoutIndexing(response: NextResponse) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return response
}

export const config = {
    // Всё, кроме API, файлов сборки и картинок
    matcher: ['/((?!api/|_next/|uploads/|.*\\.[a-zA-Z0-9]+$).*)'],
}
