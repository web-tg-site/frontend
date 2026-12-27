import type { Metadata } from 'next'
import { FinanceSettings } from '@/page/admin-finance/finance-settings'

export const metadata: Metadata = {
    title: 'Ставки'
}

export default function Page() {
    return <FinanceSettings />
}
