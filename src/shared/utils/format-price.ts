const NBSP = "\u00A0";

/** RU: 95500 → «95 500» (неразрывные пробелы по тысячам). */
export const formatPrice = (value: number | string) => {
    if (!value) return "0";
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
};

/**
 * RU: Число из строки с пробелами по тысячам: «776868» → «776 868».
 * RU: Текст («40к–50к», «х») возвращается как есть.
 */
export const groupNumber = (value: number | string | null | undefined) => {
    const text = String(value ?? "").trim();
    const digits = text.replace(/[\s.\u00A0\u202F]/g, "");
    if (!/^\d+$/.test(digits)) return text;
    return formatPrice(Number(digits));
};

/** RU: Цена со знаком рубля: «95500» → «95 500 ₽». Текст без цифр — как есть. */
export const formatRub = (value: number | string | null | undefined) => {
    const grouped = groupNumber(
        String(value ?? "").replace(/\s*(₽|руб\.?|р\.?)\s*$/i, ""),
    );
    return /^[\d\u00A0]+$/.test(grouped)
        ? `${grouped}${NBSP}₽`
        : String(value ?? "");
};
