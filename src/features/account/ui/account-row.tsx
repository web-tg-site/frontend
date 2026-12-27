import type { ReactNode } from "react";

/** Строка аккаунта: подпись, значение и кнопка, которая открывает окно. */
export const AccountRow = ({
    label,
    value,
    action = "Изменить",
    onEdit,
}: {
    label: string;
    value: ReactNode;
    action?: string;
    onEdit: () => void;
}) => (
    <li className="grid min-h-[60px] grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-4 px-5 py-2.5 max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-y-0.5">
        <span className="text-[13px] font-medium text-muted max-sm:col-span-full">
            {label}
        </span>
        <span className="truncate text-[15px] font-semibold text-ink">
            {value}
        </span>
        <button
            type="button"
            aria-label={`${action}: ${label.toLowerCase()}`}
            onClick={onEdit}
            className="h-9 shrink-0 cursor-pointer rounded-full bg-card px-4 text-[13px] font-medium text-ink shadow-card transition duration-200 hover:bg-ink hover:text-on-ink active:scale-97"
        >
            {action}
        </button>
    </li>
);
