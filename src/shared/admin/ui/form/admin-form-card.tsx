import { cn } from "@/shared/utils";
import { AdminCard } from "../admin-card";

/**
 * RU: Карточка для формы админки с опциональным заголовком и отступами.
 * EN: Admin form card with optional title and spacing.
 */
export const AdminFormCard = ({
    title,
    className = "",
    children,
}: {
    title?: string;
    className?: string;
    children: React.ReactNode;
}) => {
    return (
        <AdminCard className={cn("p-6", className)}>
            {title && (
                <p className="mb-5 text-[18px] leading-[1.2] font-semibold tracking-[-0.02em] text-ink">
                    {title}
                </p>
            )}

            {children}
        </AdminCard>
    );
};
