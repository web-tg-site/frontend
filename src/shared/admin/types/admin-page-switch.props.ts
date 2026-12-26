import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type AdminPageSwitchProps = {
    value: number;
    icon: LucideIcon;
    label: string;
    description?: string;
    children?: ReactNode;
    className?: string;
};
