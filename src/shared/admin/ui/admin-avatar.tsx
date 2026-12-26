"use client";

import { useState } from "react";
import { cn } from "@/shared/utils";

export interface AdminAvatarProps {
    /** RU: Подписанная ссылка на фото; нет — показываем инициалы. */
    photoUrl?: string | null;
    name?: string;
    email?: string;
    /** RU: Размер в пикселях. */
    size?: number;
    /** RU: Сколько букв в инициалах (в шапке — 1, в списке — 2). */
    letters?: 1 | 2;
    /** RU: Коралловый градиент под инициалами (Co-founder, своя карточка). */
    accent?: boolean;
    className?: string;
}

/**
 * RU: Аватар сотрудника админки: фото или инициалы. Если фото не загрузилось
 * RU: (протухла подписанная ссылка) — тоже инициалы.
 * EN: Admin avatar: photo or initials fallback.
 */
export const AdminAvatar = ({
    photoUrl,
    name,
    email,
    size = 40,
    letters = 2,
    accent = false,
    className,
}: AdminAvatarProps) => {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const hasPhoto = Boolean(photoUrl) && failedSrc !== photoUrl;
    const initials = (name || email || "A")
        .slice(0, letters)
        .toLocaleUpperCase("ru");

    return (
        <span
            className={cn(
                "grid flex-none place-items-center overflow-hidden rounded-full font-bold",
                hasPhoto
                    ? "bg-surface-2"
                    : accent
                      ? "bg-(image:--sway-accent-grad) text-white"
                      : "bg-surface-2 text-ink",
                className,
            )}
            style={{
                width: size,
                height: size,
                fontSize: Math.round(size * 0.33),
            }}
        >
            {hasPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка S3
                <img
                    src={photoUrl as string}
                    alt={name || email || "Фото"}
                    className="h-full w-full object-cover"
                    onError={() => setFailedSrc(photoUrl ?? null)}
                />
            ) : (
                initials
            )}
        </span>
    );
};
