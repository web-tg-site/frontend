import { cn } from "@/shared/utils";
import {
    formatAdminStatChange,
    formatAdminStatValue,
    getAdminStatValueColor,
} from "../lib/admin-stat-value";
import { AdminStatCardProps } from "../types/admin-stat-card.props";

/**
 * RU: Карточка статистики с числовым значением (-100…100) и названием.
 * EN: Stat card with a numeric value (-100…100) and a title.
 */
export const AdminStatCard = ({
    title,
    value,
    variant = "percent",
    change,
    className = "",
}: AdminStatCardProps) => {
    return (
        <div
            className={cn(
                "flex min-h-[132px] flex-col justify-between rounded-card bg-card p-5 shadow-card transition duration-300 ease-soft hover:-translate-y-0.5",
                className,
            )}
        >
            <p className="mb-6 text-[13px] font-medium text-muted">{title}</p>
            <p
                className={cn(
                    "text-[clamp(24px,2.2vw,34px)] leading-none font-semibold tracking-[-0.04em]",
                    getAdminStatValueColor(value, variant),
                )}
            >
                {formatAdminStatValue(value, variant)}
            </p>
            {change && (
                <p
                    className={cn(
                        "mt-2 text-xs font-medium",
                        getAdminStatValueColor(change.value, "percent"),
                    )}
                >
                    {formatAdminStatChange(change.value, change.label)}
                </p>
            )}
        </div>
    );
};
