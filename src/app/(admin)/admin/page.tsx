import type { Metadata } from 'next'
import { AdminOverview } from '@/page/admin-overview'

export const metadata: Metadata = {
    title: 'Обзор'
}

export default function Page() {
    return <AdminOverview />
}
