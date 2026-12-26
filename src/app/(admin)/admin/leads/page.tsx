import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdminLeads } from '@/page/admin-leads'

export const metadata: Metadata = {
    title: 'Заявки'
}

export default function Page() {
    return (
        <Suspense>
            <AdminLeads />
        </Suspense>
    )
}
