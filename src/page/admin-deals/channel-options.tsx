import Image from "next/image";
import type { AdminChannelItem } from "@/page/admin-channels/types/channel-item";
import { format } from "@/entities/crm";
import { groupNumber } from "@/shared/utils/format-price";
import { cn } from "@/shared/utils";

const subscribersWord = (n: number) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return "подписчик";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14))
        return "подписчика";
    return "подписчиков";
};

/** Аватар канала со значком соцсети в углу. */
export const ChannelAvatar = ({
    image,
    socialType,
    size = 36,
}: {
    image?: string | null;
    socialType?: string | null;
    size?: number;
}) => (
    <span
        className="relative block flex-none"
        style={{ width: size, height: size }}
    >
        {image ? (
            <Image
                src={image}
                alt=""
                width={size}
                height={size}
                className="h-full w-full rounded-full bg-surface-3 object-cover"
            />
        ) : (
            <span className="block h-full w-full rounded-full bg-surface-3" />
        )}
        {socialType && (
            <Image
                src={`/socials/${socialType}.png`}
                alt={socialType}
                width={16}
                height={16}
                className={cn(
                    "absolute -right-1 -bottom-0.5 rounded-full border-2 border-card bg-card",
                    size < 32 ? "h-3.5 w-3.5" : "h-4 w-4",
                )}
            />
        )}
    </span>
);

/** Каналы каталога для выбора в размещении: аватар, подписчики, цена. */
export const channelOptions = (channels: AdminChannelItem[]) =>
    channels.map((channel) => {
        const parts: string[] = [];
        if (channel.subscribers)
            parts.push(
                `${groupNumber(channel.subscribers)} ${subscribersWord(channel.subscribers)}`,
            );
        if (channel.price)
            parts.push(`${format.rub(channel.price * 100)} за пост`);
        return {
            value: Number(channel.id),
            label: channel.name,
            description: parts.join(" · ") || undefined,
            keywords: channel.socialType ?? undefined,
            icon: (
                <ChannelAvatar
                    image={channel.image}
                    socialType={channel.socialType}
                />
            ),
        };
    });
