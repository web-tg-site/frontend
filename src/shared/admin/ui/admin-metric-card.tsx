import type { ReactNode } from "react";
import { cn } from "@/shared/utils";

export type AdminMetricTone = "neutral" | "positive" | "negative" | "warning";

interface AdminMetricCardProps {
    label: string;
    value: ReactNode;
    /** RU: Подпись под значением: пояснение или изменение к прошлому периоду. */
    hint?: ReactNode;
    hintTone?: AdminMetricTone;
    /** RU: Акцентная карточка (итог) — фирменный градиент, как «Прибыль» в OVEL. */
    emphasis?: boolean;
    /** RU: Значение не задано (например, нет ставки) — приглушённый вид. */
    muted?: boolean;
    action?: ReactNode;
    className?: string;
}

const HINT_TONES: Record<AdminMetricTone, string> = {
    neutral: "text-muted",
    positive: "text-positive",
    negative: "text-danger",
    warning: "text-warning",
};

/**
 * RU: Плашка метрики дашборда в стиле OVEL CRM: подпись, крупное значение, пояснение.
 * EN: Dashboard metric tile in OVEL CRM style.
 */
export const AdminMetricCard = ({
    label,
    value,
    hint,
    hintTone = "neutral",
    emphasis = false,
    muted = false,
    action,
    className,
}: AdminMetricCardProps) => (
    <article
        className={cn(
            "relative flex min-h-[148px] flex-col justify-between overflow-hidden rounded-card p-5 transition duration-300 ease-soft hover:-translate-y-0.5",
            emphasis
                ? "bg-[image:var(--sway-accent-grad)] text-white shadow-accent"
                : "bg-card text-ink shadow-card",
            className,
        )}
    >
        {emphasis && (
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[40%] -right-[20%] h-[120%] w-[70%] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.28),transparent_65%)]"
            />
        )}
        <div className="relative flex items-start justify-between gap-2">
            <span
                className={cn(
                    "text-[13px] font-medium",
                    emphasis ? "text-white/75" : "text-muted",
                )}
            >
                {label}
            </span>
            {action}
        </div>
        <strong
            className={cn(
                "relative mt-5 text-[clamp(22px,2.2vw,32px)] leading-none font-semibold tracking-[-0.04em]",
                muted && !emphasis && "text-subtle",
            )}
        >
            {value}
        </strong>
        {hint && (
            <small
                className={cn(
                    "relative mt-2 text-xs font-medium",
                    emphasis ? "text-white/75" : HINT_TONES[hintTone],
                )}
            >
                {hint}
            </small>
        )}
    </article>
);
