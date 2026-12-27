import { cookies } from "next/headers";

/**
 * Пускает сотрудников с доступом «Каталог»: токен из httpOnly-куки проверяет бэкенд.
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
        return Boolean(profile?.access?.includes("catalog"));
    } catch {
        return false;
    }
}
