import { cn } from "@/shared/utils";
import { AdminButtonProps } from "../types/admin-button.props";

/**
 * RU: Текстовая кнопка-ссылка (подчёркнутый текст). Для вторичных действий в формах.
 * EN: Inline text-style button (underlined) for secondary form actions.
 */
export const AdminInlineButton = ({
    children,
    className,
    type = "button",
    ...props
}: AdminButtonProps) => {
    return (
        <button
            type={type}
            className={cn(
                "cursor-pointer border-b border-current pb-px text-[12px] text-muted transition-colors duration-200 hover:text-accent",
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
};
