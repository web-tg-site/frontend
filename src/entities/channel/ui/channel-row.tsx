"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { cn } from "@/shared/utils";
import { useCollections } from "@/shared/store/use-collections";
import { IChannel } from "../types/ichannel";

/** RU: 79279 → «79 тыс.», 1 413 202 → «1,4 млн». */
const shortCount = (raw: string | number) => {
    const n = Number(String(raw).replace(/\D/g, "")) || 0;
    if (n >= 1e6)
        return `${(n / 1e6).toFixed(1).replace(".", ",").replace(",0", "")} млн`;
    if (n >= 1e3) return `${Math.round(n / 1e3)} тыс.`;
    return String(n);
};

/**
 * RU: Компактная строка канала для каталога сайта: аватарка с соцсетью,
 * RU: название, тема, подписчики и цена, «+» добавляет в подборку.
 * EN: Compact catalog row.
 */
export const ChannelRow = ({
    id,
    image,
    name,
    category,
    subscribers,
    price,
    slug,
    socialType,
}: IChannel) => {
    const openModal = useCollections((state) => state.openModal);
    const saved = useCollections((state) =>
        state.collections.some((c) => c.channelIds.includes(id)),
    );

    return (
        <Link
            href={`/channel/${slug}`}
            className="group flex h-[66px] items-center gap-3 rounded-[18px] bg-white pr-2.5 pl-2.5 text-black transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
        >
            <span className="relative h-11 w-11 flex-none">
                <Image
                    src={image}
                    alt={name}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full bg-gray-200 object-cover"
                />
                <Image
                    src={`/socials/${socialType}.png`}
                    alt=""
                    width={18}
                    height={18}
                    className="absolute -right-1 -bottom-0.5 h-[18px] w-[18px] rounded-full border-2 border-white bg-white"
                />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] leading-tight font-medium">
                    {name}
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-[13px] text-black/50">
                    <span
                        className="h-[7px] w-[7px] flex-none rounded-full"
                        style={{ backgroundColor: category?.color }}
                        title={category?.name}
                    />
                    <span className="whitespace-nowrap">
                        {shortCount(subscribers)}
                    </span>
                    <span>·</span>
                    <span className="truncate font-medium text-black">
                        {(price || 0).toLocaleString("ru-RU")} ₽
                    </span>
                </span>
            </span>
            <button
                type="button"
                aria-label={saved ? "Уже в подборке" : "Добавить в подборку"}
                onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    openModal(id, image);
                }}
                className={cn(
                    "flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-full transition hover:scale-105",
                    saved
                        ? "bg-primary text-white"
                        : "bg-black text-white hover:bg-black/80",
                )}
            >
                {saved ? (
                    <Check size={16} strokeWidth={2.6} />
                ) : (
                    <Plus size={18} />
                )}
            </button>
        </Link>
    );
};
