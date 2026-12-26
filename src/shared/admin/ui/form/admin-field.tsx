import type { ReactNode } from "react";
import { cn } from "@/shared/utils";

/**
 * RU: Подпись над полем формы. `as="div"` — для полей, где внутри есть свои кнопки.
 */
export const AdminField = ({
    label,
    hint,
    as: Tag = "label",
    children,
    className,
}: {
    label: string;
    hint?: ReactNode;
    as?: "label" | "div";
    children: ReactNode;
    className?: string;
}) => (
    <Tag className={cn("flex min-w-0 flex-col gap-1.5", className)}>
        <span className="text-[13px] font-medium text-muted">{label}</span>
        {children}
        {hint && <span className="text-xs text-muted">{hint}</span>}
    </Tag>
);
