import { parseRubles, toRublesInput } from "@/shared/utils";

/** Поле суммы в долларах → то же в рублях и обратно, по курсу */
export const convertInput = (
    value: string,
    rate: number,
    to: "usd" | "rub",
): string => {
    const minor = parseRubles(value || "");
    if (minor === null) return value;
    // Пересчёт округляем до целых долларов и рублей
    const converted = to === "usd" ? minor / rate : minor * rate;
    return toRublesInput(Math.round(converted / 100) * 100);
};

/** Центы по курсу → копейки */
export const usdToRub = (cents: number, rate: number) =>
    Math.round(cents * rate);
