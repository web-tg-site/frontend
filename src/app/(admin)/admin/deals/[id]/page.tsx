import type { Metadata } from 'next'
import { DealPage } from '@/page/admin-deals/deal-page'

export const metadata: Metadata = {
    title: 'Сделка'
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    return <DealPage id={Number(id)} />
}
