"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/utils";

interface AdminTooltipProps {
    text: string;
    children: ReactNode;
    className?: string;
    /** Длинный текст в несколько строк вместо одной. */
    multiline?: boolean;
}

interface Position {
    x: number;
    y: number;
    below: boolean;
}

/** Места над кнопкой меньше — показываем подсказку снизу. */
const MIN_SPACE_ABOVE = 44;
const GAP = 8;

/**
 * Короткая подсказка при наведении или фокусе. Рисуется поверх страницы,
 * поэтому её не обрезают таблицы с прокруткой.
 */
export const AdminTooltip = ({
    text,
    children,
    className,
    multiline,
}: AdminTooltipProps) => {
    const anchorRef = useRef<HTMLSpanElement>(null);
    const bubbleRef = useRef<HTMLSpanElement>(null);
    const [position, setPosition] = useState<Position | null>(null);
    const isOpen = position !== null;

    const show = () => {
        const rect = anchorRef.current?.getBoundingClientRect();
        if (!rect) return;
        const below = rect.top < MIN_SPACE_ABOVE;
        setPosition({
            x: rect.left + rect.width / 2,
            y: below ? rect.bottom + GAP : rect.top - GAP,
            below,
        });
    };
    const hide = () => setPosition(null);

    // При прокрутке кнопка уезжает, подсказка не должна висеть отдельно
    useEffect(() => {
        if (!isOpen) return;
        window.addEventListener("scroll", hide, true);
        return () => window.removeEventListener("scroll", hide, true);
    }, [isOpen]);

    // Не даём подсказке выйти за край экрана
    useEffect(() => {
        const bubble = bubbleRef.current;
        if (!bubble || !position) return;
        const half = bubble.offsetWidth / 2 + GAP;
        const x = Math.min(
            Math.max(position.x, half),
            document.documentElement.clientWidth - half,
        );
        bubble.style.left = `${x}px`;
    }, [position, text]);

    return (
        <span
            ref={anchorRef}
            className={cn("inline-grid", className)}
            onPointerEnter={(event) => event.pointerType === "mouse" && show()}
            onPointerLeave={hide}
            onFocus={(event) =>
                event.target.matches(":focus-visible") && show()
            }
            onBlur={hide}
        >
            {children}
            {position &&
                createPortal(
                    <span
                        ref={bubbleRef}
                        role="tooltip"
                        className={cn(
                            "pointer-events-none fixed z-[10000] -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium text-on-ink shadow-float",
                            multiline
                                ? "w-80 max-w-[calc(100vw-16px)] whitespace-pre-line rounded-xl px-3.5 py-3 text-left leading-relaxed"
                                : "whitespace-nowrap",
                            !position.below && "-translate-y-full",
                        )}
                        style={{ left: position.x, top: position.y }}
                    >
                        {text}
                    </span>,
                    document.body,
                )}
        </span>
    );
};
