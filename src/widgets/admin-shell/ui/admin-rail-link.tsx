import Link from "next/link";
import { cn } from "@/shared/utils";
import type { NavItem } from "../types";

const RAIL_BUTTON_CLASS =
    "group/rail relative grid h-[38px] w-[38px] cursor-pointer place-items-center rounded-full transition duration-300 ease-soft active:scale-92";

/**
 * RU: Подсказка справа от иконки при наведении.
 * EN: Tooltip shown to the right of a rail icon.
 */
const RailTooltip = ({ label }: { label: string }) => (
    <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-[calc(100%+14px)] z-50 -translate-x-1.5 -translate-y-1/2 rounded-[10px] bg-ink px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-on-ink opacity-0 shadow-float transition duration-200 ease-soft group-hover/rail:translate-x-0 group-hover/rail:opacity-100 group-focus-visible/rail:translate-x-0 group-focus-visible/rail:opacity-100"
    >
        {label}
    </span>
);

/**
 * RU: Иконка-ссылка боковой панели с подсказкой.
 * EN: Rail icon link with tooltip.
 */
export const AdminRailLink = ({
    item,
    active,
}: {
    item: NavItem;
    active: boolean;
}) => {
    const Icon = item.icon;

    return (
        <Link
            href={item.href}
            aria-label={item.name}
            aria-current={active ? "page" : undefined}
            className={cn(
                RAIL_BUTTON_CLASS,
                active
                    ? "bg-ink text-on-ink"
                    : "text-muted hover:bg-surface-2 hover:text-ink",
            )}
        >
            <Icon size={18} />
            <RailTooltip label={item.name} />
        </Link>
    );
};

/**
 * RU: Кнопка боковой панели (например, «Выйти») с подсказкой.
 * EN: Rail action button with tooltip.
 */
export const AdminRailButton = ({
    label,
    icon: Icon,
    onClick,
    disabled,
}: {
    label: string;
    icon: NavItem["icon"];
    onClick: () => void;
    disabled?: boolean;
}) => (
    <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        className={cn(
            RAIL_BUTTON_CLASS,
            "text-muted hover:bg-danger-soft hover:text-danger disabled:cursor-wait disabled:opacity-60",
        )}
    >
        <Icon size={18} />
        <RailTooltip label={label} />
    </button>
);
