"use client";

import Image from "next/image";
import { Check, Plus, X } from "lucide-react";
import { cn } from "@/shared/utils";
import { IChannel } from "@/entities/channel";

/** RU: 79279 → «79 тыс.», 1 413 202 → «1,4 млн». */
export const shortCount = (raw: string | number) => {
    const n = Number(String(raw).replace(/\D/g, "")) || 0;
    if (n >= 1e6)
        return `${(n / 1e6).toFixed(1).replace(".", ",").replace(",0", "")} млн`;
    if (n >= 1e3) return `${Math.round(n / 1e3)} тыс.`;
    return String(n);
};

export const rubles = (n: number) => `${(n || 0).toLocaleString("ru-RU")} ₽`;

/**
 * RU: Компактная строка канала: аватарка с соцсетью, название, подписчики и цена.
 * RU: mode="pick" — вся строка выбирает канал; mode="remove" — крестик убирает его.
 * EN: Compact channel row for selections.
 */
export const ChannelRow = ({
    channel,
    selected = false,
    mode = "pick",
    onClick,
}: {
    channel: IChannel;
    selected?: boolean;
    mode?: "pick" | "remove";
    onClick: (id: number) => void;
}) => {
    const body = (
        <>
            <span className="relative h-11 w-11 flex-none">
                {channel.image ? (
                    <Image
                        src={channel.image}
                        alt=""
                        width={44}
                        height={44}
                        className="h-11 w-11 rounded-full bg-surface-3 object-cover"
                    />
                ) : (
                    <span className="block h-11 w-11 rounded-full bg-surface-3" />
                )}
                <Image
                    src={`/socials/${channel.socialType}.png`}
                    alt={channel.socialType}
                    width={18}
                    height={18}
                    className="absolute -right-1 -bottom-0.5 h-[18px] w-[18px] rounded-full border-2 border-card bg-card"
                />
            </span>
            <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-semibold text-ink">
                    {channel.name}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                    <span
                        className="h-1.5 w-1.5 flex-none rounded-full"
                        style={{ backgroundColor: channel.category?.color }}
                    />
                    <span className="truncate">{channel.category?.name}</span>
                </span>
            </span>
            <span className="flex-none text-right">
                <span className="block text-sm font-semibold text-ink">
                    {rubles(channel.price)}
                </span>
                <span className="block text-xs text-muted">
                    {shortCount(channel.subscribers)}
                </span>
            </span>
        </>
    );

    if (mode === "remove") {
        return (
            <div className="flex h-16 items-center gap-3 rounded-2xl bg-surface-2 pr-2 pl-2.5">
                {body}
                <button
                    type="button"
                    aria-label={`Убрать «${channel.name}»`}
                    onClick={() => onClick(channel.id)}
                    className="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-danger-soft hover:text-danger"
                >
                    <X size={16} />
                </button>
            </div>
        );
    }

    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={() => onClick(channel.id)}
            className={cn(
                "flex h-16 w-full cursor-pointer items-center gap-3 rounded-2xl border-2 pr-2 pl-2 transition duration-200 active:scale-98",
                selected
                    ? "border-accent bg-card"
                    : "border-transparent bg-card hover:border-line-strong",
            )}
        >
            {body}
            <span
                className={cn(
                    "flex h-8 w-8 flex-none items-center justify-center rounded-full transition",
                    selected ? "bg-accent text-white" : "bg-surface-2 text-ink",
                )}
            >
                {selected ? (
                    <Check size={16} strokeWidth={2.6} />
                ) : (
                    <Plus size={16} />
                )}
            </span>
        </button>
    );
};
