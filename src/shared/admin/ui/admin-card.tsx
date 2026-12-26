import { cn } from "@/shared/utils";
import { AdminCardProps } from "../types/admin-card.props";

/**
 * RU: Карточка-контейнер админки в стиле OVEL CRM: белая поверхность,
 * RU: крупное скругление и мягкая тень. Используется для блоков контента.
 * EN: OVEL-style admin card: white surface, large radius and soft shadow.
 */
export const AdminCard = ({ children, className = "" }: AdminCardProps) => {
    return (
        <div
            className={cn(
                "rounded-card bg-card text-ink shadow-card transition-colors duration-300",
                className,
            )}
        >
            {children}
        </div>
    );
};
