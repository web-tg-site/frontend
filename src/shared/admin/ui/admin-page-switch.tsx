"use client";

import { motion } from "framer-motion";
import { cn } from "@/shared/utils";
import { useAdminPageSwitcherContext } from "../lib/admin-page-switcher-context";
import type { AdminPageSwitchProps } from "../types/admin-page-switch.props";

/**
 * RU: Одна вкладка переключателя страниц — плитка в стиле metric-card OVEL CRM.
 * RU: Активная плитка заливается фирменным коралловым градиентом.
 * EN: Single page switch tile (OVEL metric card); the active one uses the accent gradient.
 */
export const AdminPageSwitch = ({
    value,
    icon: Icon,
    label,
    description,
    children,
    className,
}: AdminPageSwitchProps) => {
    const {
        value: activeValue,
        onValueChange,
        layoutId,
    } = useAdminPageSwitcherContext();
    const isActive = activeValue === value;

    return (
        <button
            type="button"
            onClick={() => onValueChange(value)}
            className={cn(
                "group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-card p-5 text-left",
                "transition duration-300 ease-soft outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                isActive
                    ? "cursor-default text-white shadow-accent"
                    : "cursor-pointer bg-card text-ink shadow-card hover:-translate-y-0.5 hover:shadow-float",
                className,
            )}
        >
            {isActive && (
                <motion.div
                    layoutId={layoutId}
                    className="absolute inset-0 rounded-card bg-(image:--sway-accent-grad)"
                    transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                    }}
                >
                    <span className="absolute -top-2/5 -right-1/5 h-[120%] w-[70%] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.28),transparent_65%)]" />
                </motion.div>
            )}

            <div
                className={cn(
                    "relative z-10 grid h-10 w-10 place-items-center rounded-full transition duration-300 ease-soft",
                    isActive
                        ? "bg-white/20 text-white"
                        : "bg-surface-2 text-ink group-hover:bg-ink group-hover:text-on-ink",
                )}
            >
                <Icon className="h-5 w-5" />
            </div>

            <div className="relative z-10 mt-6">
                {children ?? (
                    <div className="space-y-1">
                        <p
                            className={cn(
                                "text-[15px] leading-[1.25] font-semibold tracking-[-0.01em]",
                                isActive ? "text-white" : "text-ink",
                            )}
                        >
                            {label}
                        </p>

                        {description && (
                            <p
                                className={cn(
                                    "text-xs leading-[130%]",
                                    isActive ? "text-white/80" : "text-muted",
                                )}
                            >
                                {description}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </button>
    );
};
