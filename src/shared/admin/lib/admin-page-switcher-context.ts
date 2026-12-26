"use client";

import { createContext, useContext } from "react";

type AdminPageSwitcherContextValue = {
    value: number;
    onValueChange: (value: number) => void;
    layoutId: string;
};

export const AdminPageSwitcherContext =
    createContext<AdminPageSwitcherContextValue | null>(null);

export const useAdminPageSwitcherContext = () => {
    const context = useContext(AdminPageSwitcherContext);

    if (!context) {
        throw new Error(
            "AdminPageSwitch must be used inside AdminPageSwitcher",
        );
    }

    return context;
};
