import { ReactNode } from "react";
import { cn } from "@/shared/utils";

export type AdminBadgeTone =
    "neutral" | "accent" | "positive" | "warning" | "danger" | "muted";

const TONE_CLASS: Record<AdminBadgeTone, string> = {
    neutral: "bg-surface-2 text-ink",
    accent: "bg-accent-soft text-accent",
    positive: "bg-positive-soft text-positive",
    warning: "bg-warning-soft text-warning",
    danger: "bg-danger-soft text-danger",
    muted: "bg-surface-2 text-muted",
};

/**
 * RU: Плашка статуса (как ovel-badge в OVEL CRM).
 * EN: Status badge (OVEL CRM ovel-badge).
 */
export const AdminBadge = ({
    children,
    tone = "neutral",
    className,
}: {
    children: ReactNode;
    tone?: AdminBadgeTone;
    className?: string;
}) => (
    <span
        className={cn(
            "inline-flex min-h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
            TONE_CLASS[tone],
            className,
        )}
    >
        {children}
    </span>
);
