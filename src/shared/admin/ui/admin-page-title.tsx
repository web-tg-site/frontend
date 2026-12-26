import { cn } from "@/shared/utils";
import { AdminPageTitleProps } from "../types/admin-page-title.props";

/**
 * RU: Заголовок страницы админки (как page-title в OVEL CRM) с опциональным описанием.
 * EN: Admin page title (OVEL page-title) with optional description.
 */
export const AdminPageTitle = ({
    title,
    description,
    className = "",
}: AdminPageTitleProps) => {
    return (
        <div className={cn("mb-6", className)}>
            <h1 className="text-[clamp(28px,2.4vw,36px)] leading-[1.1] font-semibold tracking-[-0.03em] text-ink">
                {title}
            </h1>
            {description && (
                <p className="mt-1.5 text-[13px] text-muted">{description}</p>
            )}
        </div>
    );
};
