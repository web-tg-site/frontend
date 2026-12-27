"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sessionApi, type CodeChallenge } from "@/entities/admin-session";
import { setConfirmHandler } from "@/shared/utils";
import { CodeForm } from "./code-form";

/**
 * Окно с кодом для опасных действий. Открывается само, когда сервер просит
 * подтверждение; после верного кода исходный запрос повторяется.
 */
export const CodeConfirmProvider = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const [challenge, setChallenge] = useState<CodeChallenge | null>(null);
    const finish = useRef<((confirmed: boolean) => void) | null>(null);

    const close = useCallback((confirmed: boolean) => {
        finish.current?.(confirmed);
        finish.current = null;
        setChallenge(null);
    }, []);

    useEffect(() => {
        setConfirmHandler(async () => {
            const next = await sessionApi.requestConfirm();
            finish.current?.(false);
            setChallenge(next);
            return new Promise<boolean>((resolve) => {
                finish.current = resolve;
            });
        });
        return () => setConfirmHandler(null);
    }, []);

    return (
        <>
            {children}
            <AnimatePresence>
                {challenge && (
                    // Выше обычных окон: код могут спросить поверх подтверждения
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-overlay backdrop-blur-[2px]"
                        />
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-label="Подтвердите действие"
                            initial={{ opacity: 0, scale: 0.96, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 10 }}
                            transition={{
                                duration: 0.32,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="relative w-full max-w-[440px] rounded-[28px] bg-card p-7 text-ink shadow-float"
                        >
                            <h3 className="mb-2 text-[22px] leading-tight font-semibold tracking-[-0.02em]">
                                Подтвердите действие
                            </h3>
                            <CodeForm
                                key={challenge.challengeId}
                                challenge={challenge}
                                submitText="Подтвердить"
                                cancelText="Отменить"
                                onSubmit={async (data) => {
                                    await sessionApi.verifyConfirm(data);
                                    close(true);
                                }}
                                onCancel={() => close(false)}
                            />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};
