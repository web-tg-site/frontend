import type { Metadata } from 'next'
import { AdminSettings } from '@/page/admin-settings'

export const metadata: Metadata = {
    title: 'Настройки'
}

export default function Page() {
    return <AdminSettings />
}
