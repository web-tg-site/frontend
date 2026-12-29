"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { cn, groupNumber } from "@/shared/utils";
import { useCollections } from "@/shared/store/use-collections";
import { IChannel } from "../types/ichannel";

/** RU: 79279 → «79 279 подписчиков». */
const subscribersText = (raw: string | number) => {
    const n = Number(String(raw).replace(/\D/g, "")) || 0;
    const tail = n % 100;
    const last = n % 10;
    const word =
        tail > 10 && tail < 20
            ? "подписчиков"
            : last === 1
              ? "подписчик"
              : last >= 2 && last <= 4
                ? "подписчика"
                : "подписчиков";
    return `${groupNumber(n)} ${word}`;
};

/**
 * RU: Компактная строка канала для каталога сайта: аватарка, значок соцсети,
 * RU: название и подписчики (цена — только на странице канала), «+» добавляет в подборку.
 * EN: Compact catalog row.
 */
export const ChannelRow = ({
    id,
    image,
    name,
    subscribers,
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
            <Image
                src={image}
                alt={name}
                width={44}
                height={44}
                className="h-11 w-11 flex-none rounded-full bg-gray-200 object-cover"
            />
            <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                    <Image
                        src={`/socials/${socialType}.png`}
                        alt={socialType}
                        width={16}
                        height={16}
                        className="h-4 w-4 flex-none rounded-[5px]"
                    />
                    <span className="truncate text-[15px] leading-tight font-medium">
                        {name}
                    </span>
                </span>
                <span className="mt-1 block text-[13px] text-black/50">
                    {subscribersText(subscribers)}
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
