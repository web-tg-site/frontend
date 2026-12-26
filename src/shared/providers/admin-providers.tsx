"use client";

import { ConfirmProvider } from "@/shared/lib/confirm-dialog";
import { ToastProvider } from "@/shared/lib/toast";
import { QueryProvider } from "./query-provider";

/** Всё, что нужно страницам админки: запросы, уведомления, подтверждения. */
export const AdminProviders = ({ children }: { children: React.ReactNode }) => (
    <QueryProvider>
        <ToastProvider>
            <ConfirmProvider>{children}</ConfirmProvider>
        </ToastProvider>
    </QueryProvider>
);
