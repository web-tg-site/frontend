"use client";

import { ConfirmProvider } from "@/shared/lib/confirm-dialog";
import { CodeConfirmProvider } from "@/features/code-form";
import { ToastProvider } from "@/shared/lib/toast";
import { QueryProvider } from "./query-provider";

/** Всё, что нужно страницам админки: запросы, уведомления, подтверждения. */
export const AdminProviders = ({ children }: { children: React.ReactNode }) => (
    <QueryProvider>
        <ToastProvider>
            <CodeConfirmProvider>
                <ConfirmProvider>{children}</ConfirmProvider>
            </CodeConfirmProvider>
        </ToastProvider>
    </QueryProvider>
);
