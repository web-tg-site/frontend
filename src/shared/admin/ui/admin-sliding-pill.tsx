"use client";

import { motion } from "framer-motion";
import { cn } from "@/shared/utils";

/**
 * RU: Анимация переезда подложки — как у верхнего меню-капсулы (OVEL CRM).
 * EN: Shared slide transition of the active pill.
 */
export const ADMIN_SLIDING_PILL_TRANSITION = {
    duration: 0.52,
    ease: [0.65, 0, 0.35, 1],
} as const;

interface AdminSlidingPillProps {
    /** RU: Общий id для всех пунктов одной группы — по нему подложка переезжает. */
    layoutId: string;
    className?: string;
}

/**
 * RU: Чёрная подложка активного пункта, которая плавно переезжает между пунктами.
 * RU: Рендерится только внутри активного пункта (position: relative, z-[1]).
 * EN: Sliding active-item pill shared by the top nav, tabs and segmented controls.
 */
export const AdminSlidingPill = ({
    layoutId,
    className,
}: AdminSlidingPillProps) => (
    <motion.span
        layoutId={layoutId}
        aria-hidden="true"
        className={cn(
            "absolute inset-0 -z-[1] rounded-full bg-ink shadow-press",
            className,
        )}
        transition={ADMIN_SLIDING_PILL_TRANSITION}
    />
);
