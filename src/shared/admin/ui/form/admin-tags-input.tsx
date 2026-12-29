"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

/**
 * RU: Список коротких значений капсулами: пишешь и жмёшь Enter или «+».
 * EN: Tag input: type and press Enter to add a pill.
 */
export const AdminTagsInput = ({
    value,
    onChange,
    placeholder = "Добавить и нажать Enter",
}: {
    value: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
}) => {
    const [draft, setDraft] = useState("");
    const add = () => {
        const next = draft.trim();
        if (next && !value.includes(next)) onChange([...value, next]);
        setDraft("");
    };

    return (
        <div className="flex min-h-[52px] flex-wrap items-center gap-2 rounded-2xl bg-surface-2 p-2 focus-within:ring-4 focus-within:ring-ink/8">
            {value.map((tag) => (
                <span
                    key={tag}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-card pr-1.5 pl-3 text-sm font-medium text-ink shadow-card"
                >
                    {tag}
                    <button
                        type="button"
                        aria-label={`Убрать «${tag}»`}
                        onClick={() => onChange(value.filter((t) => t !== tag))}
                        className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-danger-soft hover:text-danger"
                    >
                        <X size={13} />
                    </button>
                </span>
            ))}
            <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === ",") {
                        event.preventDefault();
                        add();
                    } else if (
                        event.key === "Backspace" &&
                        !draft &&
                        value.length
                    ) {
                        onChange(value.slice(0, -1));
                    }
                }}
                onBlur={add}
                placeholder={value.length ? "Ещё…" : placeholder}
                className="h-8 min-w-[160px] flex-1 bg-transparent px-2 text-sm font-medium text-ink outline-none placeholder:text-subtle"
            />
            {draft.trim() && (
                <button
                    type="button"
                    onClick={add}
                    aria-label="Добавить"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-ink text-on-ink"
                >
                    <Plus size={16} />
                </button>
            )}
        </div>
    );
};
