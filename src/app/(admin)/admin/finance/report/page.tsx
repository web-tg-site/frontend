import type { Metadata } from 'next'
import { FinanceReport } from '@/page/admin-finance/report'

export const metadata: Metadata = {
    title: 'Отчёт'
}

export default function Page() {
    return <FinanceReport />
}
