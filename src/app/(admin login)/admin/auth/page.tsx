import { AdminAuth } from "@/features/admin-auth";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: 'Вход'
}

interface AdminLoginProps {
    searchParams: Promise<{ reset?: string }>
}

export default async function AdminLogin({ searchParams }: AdminLoginProps) {
    const { reset } = await searchParams

    return (
        <AdminAuth startWithReset={reset !== undefined} />
    )
}
