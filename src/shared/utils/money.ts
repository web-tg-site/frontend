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
