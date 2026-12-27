import { Check } from "lucide-react";
import { cn } from "@/shared/utils";

interface AdminCheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    className?: string;
    disabled?: boolean;
    /** span — когда строка целиком уже обёрнута в label. */
    as?: "label" | "span";
    "aria-label"?: string;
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
    as: Tag = "label",
    "aria-label": ariaLabel,
}: AdminCheckboxProps) => {
    return (
        <Tag
            className={cn(
                "relative flex items-center gap-3 cursor-pointer group select-none w-fit",
                disabled && "opacity-50 cursor-not-allowed",
                className,
            )}
        >
            {/* Скрытый нативный чекбокс */}
            <input
                type="checkbox"
                aria-label={ariaLabel}
                className="peer sr-only"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                disabled={disabled}
            />

            {/* Визуальный чекбокс */}
            <div
                className={cn(
                    "relative flex items-center justify-center w-[22px] h-[22px]",
                    "rounded-md border-2 peer-focus-visible:ring-4 peer-focus-visible:ring-ink/8 transition duration-200 ease-press",
                    // Цвета рамки
                    checked
                        ? "border-accent bg-accent"
                        : "border-line-strong bg-card group-hover:border-muted",
                )}
            >
                <Check
                    size={14}
                    strokeWidth={3.5}
                    aria-hidden
                    className={cn(
                        "text-white transition-all duration-200 ease-out",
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
        </Tag>
    );
};
