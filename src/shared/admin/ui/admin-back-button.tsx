import { ArrowLeft } from "lucide-react";
import { cn } from "@/shared/utils";
import { AdminButtonProps } from "../types/admin-button.props";

/**
 * RU: Кнопка «Вернуться назад» (пилюля со стрелкой). Для навигации с дочерних страниц.
 * EN: "Go back" pill button with arrow icon for child-page navigation.
 */
export const AdminBackButton = ({
    className,
    type = "button",
    ...props
}: Omit<AdminButtonProps, "children"> & { children?: React.ReactNode }) => {
    return (
        <button
            type={type}
            className={cn(
                "group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-card py-1.5 pr-4 pl-1.5 text-sm font-medium text-ink shadow-card transition duration-200 ease-press hover:-translate-y-px active:scale-97",
                className,
            )}
            {...props}
        >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-2 transition-colors group-hover:bg-ink group-hover:text-on-ink">
                <ArrowLeft size={16} />
            </span>
            Вернуться назад
        </button>
    );
};
