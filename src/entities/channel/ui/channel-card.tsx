'use client'

import Image from "next/image";
import Link from "next/link";
import { Check, Plus, Trash } from "lucide-react";
import { Text } from "@/shared/ui";
import { cn, formatRub, groupNumber } from "@/shared/utils";
import { ChannelCardProps } from "../types/channel-card.props";
import { useCollections } from "@/shared/store/use-collections";
import { SocialIcon } from "./social-icon";

export const ChannelCard = ({
    id,
    image,
    name,
    category,
    subscribers,
    price,
    loading,
    haveAddButton = true,
    type = "site",
    isSelected = false,
    buttonAction = 'add',
    slug,
    socialType,
    onAdminClick,
    minCard = false
}: ChannelCardProps) => {
    const openModal = useCollections((state) => state.openModal);

    const isAdmin = type === 'admin';

    if (loading) {
        return (
            <div className={cn(
                "py-3 px-4 rounded-[20px] border border-transparent",
                isAdmin ? "bg-surface-2" : "bg-white"
            )}>
                <div className="flex items-center mb-[21px]">
                    <div className={cn("w-[100px] h-[100px] rounded-[20px] mr-5 animate-pulse shrink-0", isAdmin ? "bg-surface-3" : "bg-gray-200")} />
                    <div className="flex-1">
                        <div className={cn("h-7 w-3/4 rounded-lg mb-2 animate-pulse", isAdmin ? "bg-surface-3" : "bg-gray-200")} />
                        <div className="flex items-center gap-1.5">
                            <div className={cn("w-[9px] h-[9px] rounded-full animate-pulse", isAdmin ? "bg-surface-3" : "bg-gray-200")} />
                            <div className={cn("h-4 w-1/3 rounded-md animate-pulse", isAdmin ? "bg-surface-3" : "bg-gray-200")} />
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div className={cn("h-[60px] w-full rounded-2xl animate-pulse", isAdmin ? "bg-surface-3" : "bg-gray-100")} />
                    <div className={cn("h-[60px] w-full rounded-2xl animate-pulse", isAdmin ? "bg-surface-3" : "bg-gray-100")} />
                </div>
            </div>
        )
    }

    const handleButtonClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (isAdmin && onAdminClick) {
            onAdminClick(id);
        } else {
            openModal(id, image);
        }
    };

    const cardClassName = cn(
        "py-3 px-4 rounded-[20px] group block transition-all duration-300",
        !isAdmin && "bg-white hover:-translate-y-1 hover:shadow-xl",
        isAdmin && "bg-surface-2 border border-transparent hover:border-line-strong"
    );

    const cardContent = (
        <>
            <div className={cn("flex items-center", minCard ? "" : "mb-[21px]")}>
                <div className="relative">
                    <Image 
                        width={100}
                        height={100}
                        src={image}
                        alt={name}
                        className={cn("object-cover rounded-[20px] mr-5 shrink-0 transition-opacity duration-300 group-hover:opacity-90 bg-gray-800", minCard ? "w-[80px] h-[80px]" : "w-[100px] h-[100px]")}
                    />

                    <SocialIcon 
                        social={socialType}
                        className="absolute top-2.5 right-7.5"
                    />
                </div>

                <div className="flex-1 min-w-0 pr-2">
                    <p className={cn(
                        "mb-1.5 lg:text-[24px] text-[20px] font-medium leading-tight line-clamp-2",
                        isAdmin ? "text-ink" : "text-black"
                    )}>
                        {name}
                    </p>

                    <div className={cn("items-center gap-1.5", minCard ? "hidden" : "flex")}>
                        <span 
                            style={{ backgroundColor: category.color }}
                            className="lg:w-[9px] w-1.5 lg:h-[9px] h-1.5 rounded-full shrink-0"
                        />
                        <p
                            style={{ color: category.color }}
                            className="font-medium text-[14px] lg:text-[16px] truncate"
                        >
                            {category.name}
                        </p>
                    </div>
                </div>

                {haveAddButton && (
                    <button 
                        onClick={handleButtonClick}
                        className={cn(
                            "mb-auto ml-auto cursor-pointer w-10.5 h-10.5 rounded-full flex items-center justify-center shrink-0 z-10 transition-all hover:scale-105",
                            !isAdmin && "bg-black text-white hover:bg-black/80",
                            isAdmin && buttonAction === 'add' && !isSelected && "bg-ink text-on-ink hover:opacity-80",
                            isAdmin && buttonAction === 'add' && isSelected && "bg-positive text-white",
                            isAdmin && buttonAction === 'delete' && "bg-danger-soft text-danger hover:bg-danger hover:text-white"
                        )}
                    >
                        {isAdmin && buttonAction === 'delete' ? (
                            <Trash size={18} />
                        ) : (
                            isAdmin && isSelected ? <Check size={20} /> : <Plus size={20} />
                        )}
                    </button>
                )}
            </div>

            <div className={cn("grid-cols-2 gap-3", minCard ? "hidden" : "grid")}>
                <BottomCard 
                    topText={groupNumber(subscribers)}
                    bottomText="Подписчиков"
                    isAdmin={isAdmin}
                />

                <BottomCard 
                    topText={formatRub(price)}
                    bottomText="Стоимость"
                    isAdmin={isAdmin}
                />
            </div>
        </>
    );

    if (isAdmin) {
        return (
            <div className={cardClassName}>
                {cardContent}
            </div>
        );
    }

    return (
        <Link href={`/channel/${slug}`} className={cardClassName}>
            {cardContent}
        </Link>
    );
}

const BottomCard = ({
    topText,
    bottomText,
    isAdmin
}: {
    topText: string,
    bottomText: string,
    isAdmin: boolean
}) => {
    return (
        <div className={cn(
            "w-full pt-1 pb-2 px-2 border text-center rounded-2xl transition-colors duration-300",
            !isAdmin && "border-black/5 bg-[#F9F9F9] group-hover:bg-[#f0f0f0]",
            isAdmin && "border-transparent bg-card" 
        )}>
            <Text variant="2" className={cn(isAdmin ? "text-ink" : "text-black")}>
                {topText}
            </Text>
            <Text variant="4" className={cn(isAdmin ? "text-muted" : "text-black/60")}>
                {bottomText}
            </Text>
        </div>
    )
}