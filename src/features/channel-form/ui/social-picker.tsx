"use client";

import { AdminSegmentedControl } from "@/shared/admin";
import { SocialGlyph } from "@/shared/ui/social-glyph";

const SOCIALS = [
    { value: "telegram", label: "Telegram" },
    { value: "vk", label: "ВКонтакте" },
    { value: "max", label: "MAX" },
] as const;

/**
 * RU: Выбор соцсети капсулой с одноцветными значками, как переключатели в CRM.
 * EN: Social network picker as a segmented capsule with monochrome glyphs.
 */
export const SocialPicker = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) => (
    <AdminSegmentedControl
        aria-label="Соцсеть"
        tone="muted"
        value={value}
        onChange={onChange}
        options={SOCIALS.map((social) => ({
            value: social.value,
            label: social.label,
            icon: <SocialGlyph social={social.value} size={15} />,
        }))}
    />
);
