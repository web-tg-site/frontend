import type { Metadata } from 'next'
import { EditDeal } from '@/page/admin-deals/edit-deal'

export const metadata: Metadata = {
    title: 'Изменить сделку'
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    return <EditDeal id={Number(id)} />
}
