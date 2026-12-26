import type { Metadata } from 'next'
import { FinanceSettings } from '@/page/admin-finance/finance-settings'

export const metadata: Metadata = {
    title: 'Ставки и доли'
}

export default function Page() {
    return <FinanceSettings />
}
