import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CreateDeal } from '@/page/admin-deals/create-deal'

export const metadata: Metadata = {
    title: 'Новая РК'
}

export default function Page() {
    return (
        <Suspense>
            <CreateDeal />
        </Suspense>
    )
}
