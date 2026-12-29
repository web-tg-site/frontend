"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { cn } from "@/shared/utils";

const SOCIALS = [
    { value: "telegram", label: "Telegram" },
    { value: "vk", label: "ВКонтакте" },
    { value: "max", label: "MAX" },
] as const;

/**
 * RU: Выбор соцсети крупными плашками с иконками.
 * EN: Social network picker as large tiles with icons.
 */
export const SocialPicker = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) => (
    <div
        role="radiogroup"
        aria-label="Соцсеть"
        className="grid grid-cols-3 gap-2"
    >
        {SOCIALS.map((social) => {
            const on = value === social.value;
            return (
                <button
                    key={social.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => onChange(social.value)}
                    className={cn(
                        "relative flex h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 px-3.5 text-left text-[15px] font-semibold transition duration-200 active:scale-98",
                        on
                            ? "border-ink bg-card text-ink"
                            : "border-transparent bg-surface-2 text-muted hover:text-ink",
                    )}
                >
                    <Image
                        src={`/socials/${social.value}.png`}
                        alt=""
                        width={28}
                        height={28}
                        className={cn(
                            "h-7 w-7 transition",
                            !on && "opacity-70 grayscale-[0.3]",
                        )}
                    />
                    {social.label}
                    {on && (
                        <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-ink text-on-ink">
                            <Check size={12} strokeWidth={3} />
                        </span>
                    )}
                </button>
            );
        })}
    </div>
);
