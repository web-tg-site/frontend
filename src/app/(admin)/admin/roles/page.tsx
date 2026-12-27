import { AdminPeople } from '@/page/admin-people'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Роли и права'
}

export default function page() {
    return (
        <AdminPeople />
    )
}
