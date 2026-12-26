import type { Metadata } from 'next'
import { AdminDeals } from '@/page/admin-deals'

export const metadata: Metadata = {
    title: 'Сделки'
}

export default function Page() {
    return <AdminDeals />
}
