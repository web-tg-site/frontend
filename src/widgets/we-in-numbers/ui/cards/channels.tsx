'use client'

import Marquee from "react-fast-marquee";
import { WeCard } from "../we-card";
import { CHANNELS } from "../../config/channels";
import { ChannelBadge } from "../channel-badge";
import { Numbers, Text } from "@/shared/ui/text";
import { useChannelNumber } from "../../api/use-channel-number";
import { cn } from "@/shared/utils";
import { CARD_CLASSES } from "../config/card-classes";
import { NUMBER_CLASSES } from "../config/number-classes";

export const Channels = () => {
    const { data } = useChannelNumber();

    const channels = data ?? CHANNELS;

    return (
        <div className="col-span-1 min-[1025px]:col-span-5">
            <div className="grid grid-cols-1 gap-2">
                <WeCard>
                    <div className="py-1 w-full overflow-hidden">
                        <Marquee speed={40} pauseOnHover={true}>
                            {channels.map((item) => (
                                <ChannelBadge key={item.id} item={item} />
                            ))}
                        </Marquee>
                    </div>
                </WeCard>

                <WeCard className={cn(CARD_CLASSES, "flex-wrap content-center gap-y-0.5 lg:gap-y-0.5 py-3")}>
                    <Numbers className={NUMBER_CLASSES}>
                        4,5К+
                    </Numbers>

                    <Text variant="3" className="flex-1 text-black/60">
                        сообществ, каналов, инфлюенсеров
                    </Text>

                    <p className="w-full text-xs text-black/40">
                        Какие соцсети, уточняйте у менеджера
                    </p>
                </WeCard>

                <WeCard className={cn(CARD_CLASSES, "justify-end")}>
                    <Numbers className={NUMBER_CLASSES}>
                        180+
                    </Numbers>

                    <Text variant="3" className="text-black/60">
                        VK сообществ
                    </Text>
                </WeCard>

                <WeCard className={cn(CARD_CLASSES)}>
                    <Numbers className={NUMBER_CLASSES}>
                        850+
                    </Numbers>

                    <Text variant="3" className="text-black/60">
                        MAX каналов
                    </Text>
                </WeCard>
            </div>
        </div>
    )
}