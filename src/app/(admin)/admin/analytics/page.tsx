import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdminAnalytics } from '@/page/admin-analytics'

export const metadata: Metadata = {
    title: 'Аналитика'
}

export default function Page() {
    return (
        <Suspense>
            <AdminAnalytics />
        </Suspense>
    )
}
