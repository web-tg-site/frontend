/**
 * RU: Минималистичные одноцветные значки соцсетей (цвет берут от текста).
 * EN: Monochrome social glyphs using currentColor.
 */
export const SocialGlyph = ({
    social,
    size = 16,
    className,
}: {
    social: "telegram" | "vk" | "max" | string;
    size?: number;
    className?: string;
}) => {
    if (social === "telegram") {
        return (
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
                className={className}
            >
                <path d="M21.4 3.6 2.9 10.8c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8L23 5c.3-1.4-.5-2-1.6-1.4ZM8.3 13.5l10-6.3c.5-.3.9-.1.6.2l-8.6 7.7-.3 3.6-1.7-5.2Z" />
            </svg>
        );
    }
    if (social === "vk") {
        return (
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
                className={className}
            >
                <path d="M12.8 18.2C6 18.2 2.1 13.5 2 5.8h3.4c.1 5.6 2.6 8 4.6 8.5V5.8h3.2v4.9c2-.2 4-2.4 4.7-4.9h3.2c-.5 3-2.8 5.2-4.4 6.1 1.6.7 4.1 2.7 5.1 6.3h-3.5c-.8-2.4-2.7-4.2-5.1-4.5v4.5h-.4Z" />
            </svg>
        );
    }
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            aria-hidden
            className={className}
        >
            <path
                d="M12 3.5a8.5 8.5 0 1 1-4.1 15.9L4 20.5l1.1-3.9A8.5 8.5 0 0 1 12 3.5Z"
                strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="3.2" />
        </svg>
    );
};
