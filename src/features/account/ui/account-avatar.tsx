"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { staffApi, useStaffAction } from "@/entities/staff";
import { ADMIN_PHOTO_ACCEPT, AdminAvatar, getPhotoError } from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { resizePhoto } from "@/shared/lib/resize-photo";
import { useToast } from "@/shared/lib/toast";
import type { AdminResponse } from "@/shared/types";
import { cn, getErrorMessage } from "@/shared/utils";

const AVATAR_SIZE = 88;

/** Крупная аватарка: клик выбирает файл и сразу сохраняет, рядом «удалить». */
export const AccountAvatar = ({ profile }: { profile: AdminResponse }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const toast = useToast();
    const { confirm } = useConfirm();
    const [uploading, setUploading] = useState(false);
    const save = useStaffAction(staffApi.updateProfile, {
        success: "Фото сохранено",
    });

    const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        const problem = getPhotoError(file);
        if (problem) return toast.error(problem);

        setUploading(true);
        try {
            await save.mutateAsync({ photo: await resizePhoto(file) });
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setUploading(false);
        }
    };

    const askRemove = () =>
        confirm({
            title: "Удалить фото?",
            description: "Вместо него будет первая буква имени.",
            confirmText: "Удалить",
            onConfirm: async () => {
                await save.mutateAsync({ photo: null });
            },
        });

    return (
        <div className="relative shrink-0" style={{ width: AVATAR_SIZE }}>
            <button
                type="button"
                aria-label={profile.photo ? "Сменить фото" : "Загрузить фото"}
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="group relative block cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:cursor-wait"
            >
                <AdminAvatar
                    photoUrl={profile.photo}
                    name={profile.name}
                    email={profile.email}
                    size={AVATAR_SIZE}
                    letters={1}
                    accent
                />
                <span
                    className={cn(
                        "absolute inset-0 grid place-items-center rounded-full bg-black/45 text-white transition duration-200",
                        uploading
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                    )}
                >
                    {uploading ? (
                        <Loader2 size={22} className="animate-spin" />
                    ) : (
                        <Pencil size={20} />
                    )}
                </span>
            </button>

            {profile.photo && !uploading && (
                <button
                    type="button"
                    aria-label="Удалить фото"
                    title="Удалить фото"
                    onClick={askRemove}
                    className="absolute -right-1.5 -bottom-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-[3px] border-card bg-surface-2 text-muted transition hover:bg-danger-soft hover:text-danger"
                >
                    <Trash2 size={14} />
                </button>
            )}

            <input
                ref={inputRef}
                type="file"
                accept={ADMIN_PHOTO_ACCEPT}
                aria-label="Файл с фото"
                className="hidden"
                onChange={handleFile}
            />
        </div>
    );
};
