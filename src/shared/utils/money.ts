/** «12 500,50» → 1250050 копеек. Пусто или не число → null. */
export const parseRubles = (value: string): number | null => {
    const clean = value.replace(/[\s\u00a0₽]/g, "").replace(",", ".");
    if (!/^-?\d+(\.\d{1,2})?$/.test(clean)) return null;
    return Math.round(Number(clean) * 100);
};

/** 1250050 копеек → «12500,5» для поля ввода. */
export const toRublesInput = (kopecks: number | null | undefined): string =>
    kopecks === null || kopecks === undefined
        ? ""
        : String(kopecks / 100).replace(".", ",");

/**
 * Сумма в поле ввода с пробелами по тысячам: «1250000,5» → «1 250 000,5».
 * Оставляет только цифры, минус в начале и одну запятую с двумя знаками.
 */
export const groupRubles = (value: string): string => {
    const negative = value.trim().startsWith("-");
    const clean = value.replace(/[^\d.,]/g, "").replace(".", ",");
    const [whole = "", ...rest] = clean.split(",");
    const fraction = rest.join("").slice(0, 2);
    const digits = whole.replace(/^0+(?=\d)/, "");
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return (
        (negative ? "-" : "") +
        grouped +
        (clean.includes(",") ? `,${fraction}` : "")
    );
};
