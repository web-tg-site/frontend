"use client";

import {
    createContext,
    useContext,
    useState,
    ReactNode,
    useCallback,
    useEffect,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { isAxiosError } from "axios";

export interface ConfirmOptions {
    title: ReactNode;
    description?: ReactNode;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void | Promise<void>;
}

interface ConfirmContextType {
    confirm: (options: ConfirmOptions) => void;
    close: () => void;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

/**
 * RU: Хук для вызова модального подтверждения (например, перед удалением).
 * EN: Hook to open a confirmation modal (for example, before deletion).
 * RU: Использование: const { confirm } = useConfirm(); confirm({ title: 'Удалить?', onConfirm: async () => { ... } });
 * EN: Usage: const { confirm } = useConfirm(); confirm({ title: 'Delete?', onConfirm: async () => { ... } });
 */
export const useConfirm = () => {
    const context = useContext(ConfirmContext);
    if (!context) {
        throw new Error("useConfirm must be used within a ConfirmProvider");
    }
    return context;
};

/**
 * RU: Провайдер модального окна подтверждения. Оборачивает дерево, в котором используется useConfirm.
 * EN: Confirmation modal provider that wraps the tree where useConfirm is used.
 */
export const ConfirmProvider = ({ children }: { children: ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [options, setOptions] = useState<ConfirmOptions>({
        title: "",
        onConfirm: () => {},
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const confirm = useCallback((opts: ConfirmOptions) => {
        setOptions(opts);
        setError(null);
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
        setIsLoading(false);
        setError(null);
    }, []);

    const handleConfirm = async () => {
        setIsLoading(true);
        setError(null);

        try {
            await options.onConfirm();
            close();
        } catch (e: unknown) {
            console.error(e);
            setIsLoading(false);

            let errorMessage = "Произошла неизвестная ошибка";

            if (isAxiosError(e) && e.response?.data) {
                const msg = e.response.data.message;
                errorMessage = Array.isArray(msg)
                    ? msg.join(", ")
                    : String(msg);
            } else if (e instanceof Error) {
                errorMessage = e.message;
            } else if (typeof e === "string") {
                errorMessage = e;
            }

            setError(errorMessage);
        }
    };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (isOpen && event.key === "Escape") {
                close();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, close]);

    return (
        <ConfirmContext.Provider value={{ confirm, close }}>
            {children}

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={close}
                            className="absolute inset-0 cursor-pointer bg-overlay backdrop-blur-[2px]"
                        />

                        <motion.div
                            role="alertdialog"
                            aria-modal="true"
                            initial={{ opacity: 0, scale: 0.96, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 10 }}
                            transition={{
                                duration: 0.32,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="relative w-full max-w-[440px] cursor-default overflow-hidden rounded-[28px] bg-card p-7 text-ink shadow-float"
                        >
                            <div className="mb-7 flex flex-col gap-2">
                                <h3 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">
                                    {options.title}
                                </h3>
                                {options.description && (
                                    <div className="text-[15px] text-muted">
                                        {options.description}
                                    </div>
                                )}
                            </div>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    className="mb-5 rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
                                >
                                    {error}
                                </motion.div>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={close}
                                    disabled={isLoading}
                                    className="h-11 cursor-pointer rounded-full border border-line bg-card text-sm font-semibold text-ink transition duration-200 ease-press hover:bg-surface-2 active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {options.cancelText ?? "Отменить"}
                                </button>
                                <button
                                    onClick={handleConfirm}
                                    disabled={isLoading}
                                    className="h-11 cursor-pointer rounded-full bg-danger text-sm font-semibold text-white shadow-press transition duration-200 ease-press hover:opacity-90 active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isLoading
                                        ? "..."
                                        : (options.confirmText ?? "Удалить")}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </ConfirmContext.Provider>
    );
};
