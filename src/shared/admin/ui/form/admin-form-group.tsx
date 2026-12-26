import { cn } from "@/shared/utils";

/**
 * RU: Группа полей формы: заголовок (title) и дочерние элементы.
 * EN: Form field group with title and child elements.
 */
export const AdminFormGroup = ({
    title,
    children,
    className = "",
}: {
    title: string;
    children: React.ReactNode;
    className?: string;
}) => {
    return (
        <div className={cn(className)}>
            <p className="mb-2.5 text-[13px] leading-[1.3] font-medium text-muted">
                {title}
            </p>

            {children}
        </div>
    );
};
