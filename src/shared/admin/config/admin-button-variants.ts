import type { AdminButtonProps } from "../types/admin-button.props";

/**
 * RU: Цветовые схемы кнопок админки (стиль OVEL CRM).
 * EN: Admin button color schemes (OVEL CRM style).
 */
export const ADMIN_BUTTON_VARIANTS: Record<
    NonNullable<AdminButtonProps["variant"]>,
    string
> = {
    primary:
        "bg-ink border-ink text-on-ink shadow-press hover:shadow-float hover:opacity-90",
    secondary:
        "bg-card border-line text-ink hover:bg-surface-2 hover:border-line-strong",
    accent: "bg-accent border-accent text-white shadow-accent hover:bg-accent-hover hover:border-accent-hover active:bg-accent-pressed",
    danger: "bg-danger-soft border-transparent text-danger hover:bg-danger hover:text-white",
};
