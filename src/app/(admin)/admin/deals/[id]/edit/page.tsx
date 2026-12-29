import { redirect } from 'next/navigation'

/** РК правится во всплывающем окне на её странице, размещения — по одному */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    redirect(`/admin/deals/${Number(id)}`)
}
