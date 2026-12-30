import type { Metadata } from 'next'
import { FinanceDebts } from '@/page/admin-finance/debts'

export const metadata: Metadata = {
    title: 'Долги и активы'
}

export default function Page() {
    return <FinanceDebts />
}
