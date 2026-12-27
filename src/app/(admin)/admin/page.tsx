import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdminOverview } from '@/page/admin-overview'

export const metadata: Metadata = {
    title: 'Дашборд'
}

export default function Page() {
    return (
        <Suspense>
            <AdminOverview />
        </Suspense>
    )
}
