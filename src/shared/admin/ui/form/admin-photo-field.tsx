"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Camera, Trash2 } from "lucide-react";
import { AdminAvatar } from "../admin-avatar";

export const ADMIN_PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_SIZE_MB = 15;

/** Почему файл не подойдёт; null — подойдёт. Перед отправкой фото уменьшается. */
export const getPhotoError = (file: File): string | null => {
    if (!ADMIN_PHOTO_ACCEPT.split(",").includes(file.type)) {
        return "Подойдёт JPG, PNG или WEBP";
    }
    return file.size > MAX_SIZE_MB * 1024 * 1024
        ? `Фото не больше ${MAX_SIZE_MB} МБ`
        : null;
};

/**
 * RU: Значение поля фото: undefined — не менять, File — новое фото, null — убрать.
 * EN: Photo field value: undefined keeps, File replaces, null removes.
 */
export type AdminPhotoValue = File | null | undefined;

export interface AdminPhotoFieldProps {
    /** RU: Текущее фото с бэка. */
    currentUrl?: string | null;
    value: AdminPhotoValue;
    onChange: (value: AdminPhotoValue) => void;
    name?: string;
    email?: string;
    disabled?: boolean;
}

/**
 * RU: Фото профиля: превью (фото или инициалы), «Загрузить» и «Убрать».
 * EN: Profile photo picker with preview, upload and remove.
 */
export const AdminPhotoField = ({
    currentUrl,
    value,
    onChange,
    name,
    email,
    disabled,
}: AdminPhotoFieldProps) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<string | null>(null);

    const objectUrl = useMemo(
        () => (value instanceof File ? URL.createObjectURL(value) : null),
        [value],
    );
    useEffect(
        () => () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        },
        [objectUrl],
    );

    const previewUrl =
        value === null ? null : (objectUrl ?? currentUrl ?? null);

    const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        const problem = getPhotoError(file);
        if (problem) return setError(problem);

        setError(null);
        onChange(file);
    };

    return (
        <div className="flex items-center gap-4">
            <AdminAvatar
                photoUrl={previewUrl}
                name={name}
                email={email}
                size={64}
                accent
            />
            <div className="grid gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => inputRef.current?.click()}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-[13px] font-semibold text-ink transition duration-200 hover:border-line-strong active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Camera size={15} />
                        {previewUrl ? "Заменить фото" : "Загрузить фото"}
                    </button>
                    {previewUrl && (
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                                setError(null);
                                onChange(currentUrl ? null : undefined);
                            }}
                            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted transition duration-200 hover:bg-danger-soft hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Trash2 size={14} />
                            Убрать
                        </button>
                    )}
                </div>
                <small className="text-[12px] text-muted">
                    {error ? (
                        <span className="font-medium text-danger">{error}</span>
                    ) : (
                        `JPG, PNG или WEBP, до ${MAX_SIZE_MB} МБ`
                    )}
                </small>
                <input
                    ref={inputRef}
                    type="file"
                    accept={ADMIN_PHOTO_ACCEPT}
                    hidden
                    aria-label="Фото профиля"
                    onChange={handleFile}
                />
            </div>
        </div>
    );
};
