import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FinancePayouts } from '@/page/admin-finance/payouts'

export const metadata: Metadata = {
    title: 'Выплаты админам'
}

export default function Page() {
    return (
        <Suspense>
            <FinancePayouts />
        </Suspense>
    )
}
