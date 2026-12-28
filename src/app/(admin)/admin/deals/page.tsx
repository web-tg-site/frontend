import type { Metadata } from 'next'
import { AdminDeals } from '@/page/admin-deals'

export const metadata: Metadata = {
    title: 'РК'
}

export default function Page() {
    return <AdminDeals />
}
