import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdminFinance } from '@/page/admin-finance'

export const metadata: Metadata = {
    title: 'Финансы'
}

export default function Page() {
    return (
        <Suspense>
            <AdminFinance />
        </Suspense>
    )
}
