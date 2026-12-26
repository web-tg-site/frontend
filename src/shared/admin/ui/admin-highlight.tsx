/**
 * RU: Подсвечивает найденную часть текста: совпадение — обычным цветом, остальное — приглушённо.
 */
export const AdminHighlight = ({
    text,
    term = "",
}: {
    text: string;
    term?: string;
}) => {
    const needle = term.trim().toLowerCase();
    const start = needle ? text.toLowerCase().indexOf(needle) : -1;

    if (start === -1) return <>{text}</>;

    const end = start + needle.length;
    return (
        <span className="text-subtle">
            {text.slice(0, start)}
            <span className="text-ink">{text.slice(start, end)}</span>
            {text.slice(end)}
        </span>
    );
};
