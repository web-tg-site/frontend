import type { Metadata } from 'next'
import { FinanceItems } from '@/page/admin-finance/items'

export const metadata: Metadata = {
    title: 'Статьи расходов'
}

export default function Page() {
    return <FinanceItems />
}
