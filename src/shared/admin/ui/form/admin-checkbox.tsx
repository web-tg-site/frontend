import { cn } from "@/shared/utils";

interface AdminCheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    className?: string;
    disabled?: boolean;
}

/**
 * RU: Чекбокс админки. Кастомный вид (квадрат с галочкой), опциональный label.
 * EN: Admin checkbox with custom square checkmark UI and optional label.
 */
export const AdminCheckbox = ({
    checked,
    onChange,
    label,
    className,
    disabled,
}: AdminCheckboxProps) => {
    return (
        <label
            className={cn(
                "flex items-center gap-3 cursor-pointer group select-none w-fit",
                disabled && "opacity-50 cursor-not-allowed",
                className,
            )}
        >
            {/* Скрытый нативный чекбокс */}
            <input
                type="checkbox"
                className="hidden"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                disabled={disabled}
            />

            {/* Визуальный чекбокс */}
            <div
                className={cn(
                    "relative flex items-center justify-center w-[22px] h-[22px]",
                    "rounded-md border-2 transition duration-200 ease-press",
                    // Цвета рамки
                    checked
                        ? "border-accent bg-accent"
                        : "border-line-strong bg-card group-hover:border-muted",
                )}
            >
                {/* Внутренний квадрат (индикатор) */}
                <div
                    className={cn(
                        "h-2 w-2 rounded-[3px] bg-white",
                        "transition-all duration-200 ease-out",
                        checked ? "scale-100 opacity-100" : "scale-0 opacity-0",
                    )}
                />
            </div>

            {/* Текст лейбла */}
            {label && (
                <span
                    className={cn(
                        "text-sm lg:text-base font-medium transition-colors",
                        checked ? "text-ink" : "text-ink group-hover:text-ink",
                    )}
                >
                    {label}
                </span>
            )}
        </label>
    );
};
