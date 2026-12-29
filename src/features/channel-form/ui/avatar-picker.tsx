"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { cn } from "@/shared/utils";

const ACCEPT = ["image/png", "image/jpeg", "image/webp"];

/**
 * RU: Аватарка канала кружком: нажать или перетащить картинку, при наведении — «Заменить».
 * EN: Round channel avatar picker with click, drag-and-drop and hover overlay.
 */
export const AvatarPicker = ({
    value,
    onChange,
    error,
}: {
    value: File | string | null;
    onChange: (value: File | null) => void;
    error?: string;
}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const [problem, setProblem] = useState<string | null>(null);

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
    const preview =
        objectUrl ?? (typeof value === "string" && value ? value : null);

    const take = (file?: File | null) => {
        if (!file) return;
        if (!ACCEPT.includes(file.type)) {
            setProblem("Подойдёт JPG, PNG или WEBP");
            return;
        }
        setProblem(null);
        onChange(file);
    };

    const message = problem ?? error;

    return (
        <div className="flex flex-col items-center gap-3">
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setDragging(false);
                    take(event.dataTransfer.files?.[0]);
                }}
                aria-label={
                    preview ? "Заменить аватарку" : "Загрузить аватарку"
                }
                className={cn(
                    "group relative flex h-36 w-36 cursor-pointer items-center justify-center overflow-hidden rounded-full transition duration-200",
                    preview
                        ? "bg-surface-2"
                        : "border-2 border-dashed border-line-strong bg-surface-2 hover:border-ink",
                    dragging && "scale-105 border-accent",
                    message && !preview && "border-danger",
                )}
            >
                {preview ? (
                    <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={preview}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/55 text-[13px] font-semibold text-white opacity-0 transition duration-200 group-hover:opacity-100">
                            <Camera size={20} />
                            Заменить
                        </span>
                    </>
                ) : (
                    <span className="flex flex-col items-center gap-1.5 text-[13px] font-semibold text-muted transition group-hover:text-ink">
                        <ImagePlus size={26} strokeWidth={1.8} />
                        Аватарка
                    </span>
                )}
            </button>
            {preview ? (
                <button
                    type="button"
                    onClick={() => onChange(null)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium text-muted transition hover:bg-danger-soft hover:text-danger"
                >
                    <Trash2 size={14} />
                    Убрать
                </button>
            ) : (
                <span
                    className={cn(
                        "max-w-[180px] text-center text-xs",
                        message ? "font-medium text-danger" : "text-muted",
                    )}
                >
                    {message ?? "Нажмите или перетащите картинку"}
                </span>
            )}
            <input
                ref={inputRef}
                type="file"
                hidden
                accept={ACCEPT.join(",")}
                onChange={(event) => {
                    take(event.target.files?.[0]);
                    event.target.value = "";
                }}
            />
        </div>
    );
};
