import type { ReactNode } from "react";

export type AdminPageSwitcherProps = {
    value: number;
    onValueChange: (value: number) => void;
    children: ReactNode;
    className?: string;
};
