import type { Metadata } from 'next'
import { AdminFunds } from '@/page/admin-funds'

export const metadata: Metadata = {
    title: 'Фонды'
}

export default function Page() {
    return <AdminFunds />
}
