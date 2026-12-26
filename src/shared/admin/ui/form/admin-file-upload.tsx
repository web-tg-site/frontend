"use client";

import { useRef, useState, ChangeEvent, DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash } from "lucide-react";
import { cn } from "@/shared/utils";
import { AdminFileUploadProps } from "../../types/admin-file-upload.props";

/**
 * RU: Загрузка файла админки. Поддержка drag-and-drop, превью имени, удаление.
 * RU: Варианты: standard, alternative. По умолчанию accept="image/*".
 * EN: Admin file uploader with drag-and-drop, filename preview, and remove action.
 * EN: Variants: standard, alternative. Default accept is "image/*".
 */
export const AdminFileUpload = ({
    className,
    placeholder = "Загрузить файл",
    accept = "image/*",
    variant = "standard",
    error,
    value,
    onChange,
    name,
    disabled,
}: AdminFileUploadProps) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [internalFile, setInternalFile] = useState<File | string | null>(
        null,
    );

    const file = value !== undefined ? value : internalFile;

    const handleClick = () => {
        if (!disabled) inputRef.current?.click();
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        if (selectedFile) {
            onChange?.(selectedFile);
            setInternalFile(selectedFile);
        }
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange?.(null);
        setInternalFile(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (disabled) return;

        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) {
            if (accept === "image/*" && !droppedFile.type.startsWith("image/"))
                return;
            onChange?.(droppedFile);
            setInternalFile(droppedFile);
        }
    };

    const fileLabel = (() => {
        if (!file) return "";
        if (file instanceof File) return file.name;
        try {
            const url = new URL(file);
            const last = url.pathname.split("/").filter(Boolean).pop();
            return last || file;
        } catch {
            const parts = file.split("/").filter(Boolean);
            return parts.pop() || file;
        }
    })();

    return (
        <div className="w-full flex flex-col">
            <div
                onClick={handleClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                    "relative w-full flex items-center justify-between transition-all duration-300 cursor-pointer outline-none group",
                    "pl-4 py-3 lg:pl-5 lg:py-3.5 pr-4 lg:pr-5",
                    "text-sm lg:text-base font-medium",
                    variant === "standard" && [
                        "bg-surface-2 border rounded-xl",
                        isDragging
                            ? "border-line-strong bg-surface-3"
                            : "border-transparent",
                        !file && "hover:border-line hover:bg-surface-3",
                    ],
                    variant === "alternative" && [
                        "bg-card border rounded-[16px]",
                        isDragging
                            ? "border-accent bg-accent-soft"
                            : "border-line-soft",
                        !file && "hover:border-line",
                    ],
                    error &&
                        "border-danger/40 bg-danger-soft hover:bg-danger-soft",
                    disabled &&
                        "opacity-50 cursor-not-allowed pointer-events-none",
                    className,
                )}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    className="hidden"
                    onChange={handleFileChange}
                    name={name}
                    disabled={disabled}
                />

                <div className="flex-1 truncate mr-4">
                    {file ? (
                        <span
                            className={cn(
                                "text-ink underline decoration-ink/30 underline-offset-4",
                                error && "text-danger",
                            )}
                        >
                            {fileLabel}
                        </span>
                    ) : (
                        <span
                            className={cn(
                                "text-muted transition-colors group-hover:text-muted",
                                error && "text-danger/60",
                            )}
                        >
                            {placeholder}
                        </span>
                    )}
                </div>

                <div className="flex-shrink-0 text-muted">
                    {file ? (
                        <div
                            onClick={handleRemove}
                            className="flex h-6 w-6 items-center justify-center -mr-1 rounded-md hover:bg-surface-2 hover:text-danger transition-colors"
                        >
                            <Trash size={20} />
                        </div>
                    ) : (
                        <div className="group-hover:text-ink transition-colors">
                            <Plus size={24} />
                        </div>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ height: 0, opacity: 0, y: -5 }}
                        animate={{ height: "auto", opacity: 1, y: 0 }}
                        exit={{ height: 0, opacity: 0, y: -5 }}
                        transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                            mass: 1,
                        }}
                        className="overflow-hidden"
                    >
                        <p className="pt-1.5 text-xs text-danger font-medium ml-1 px-4">
                            {error}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
