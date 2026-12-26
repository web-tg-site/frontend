"use client";

import { useId } from "react";
import { cn } from "@/shared/utils";
import { AdminPageSwitcherContext } from "../lib/admin-page-switcher-context";
import type { AdminPageSwitcherProps } from "../types/admin-page-switcher.props";

/**
 * RU: Контейнер переключателя страниц. Управляет активным значением и раскладкой.
 * EN: Page switch container that controls active value and layout.
 */
export const AdminPageSwitcher = ({
    value,
    onValueChange,
    children,
    className,
}: AdminPageSwitcherProps) => {
    const layoutId = useId();

    return (
        <AdminPageSwitcherContext.Provider
            value={{ value, onValueChange, layoutId }}
        >
            <div
                className={cn(
                    "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5",
                    className,
                )}
            >
                {children}
            </div>
        </AdminPageSwitcherContext.Provider>
    );
};
