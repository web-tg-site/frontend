import { cookies } from "next/headers";

/**
 * Пускает администратора и основателя: токен из httpOnly-куки проверяет бэкенд.
 * Каналы модератор не меняет, поэтому ему доступ закрыт.
 */
export async function isAdminRequest(): Promise<boolean> {
    const token = (await cookies()).get("accessToken")?.value;
    const apiHost = process.env.NEXT_PUBLIC_API_HOST?.replace(/\/$/, "");

    if (!token || !apiHost) return false;

    try {
        const response = await fetch(`${apiHost}/admin/profile`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
        });
        if (!response.ok) return false;

        const profile = await response.json();
        return profile?.type === "admin" || profile?.type === "founder";
    } catch {
        return false;
    }
}
