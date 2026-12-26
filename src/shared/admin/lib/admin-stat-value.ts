export const getAdminStatValueColor = (
    value: number,
    variant: "percent" | "count" = "percent",
) => {
    if (variant === "count") return "text-ink";

    if (value > 0) return "text-positive";
    if (value < 0) return "text-danger";
    return "text-ink";
};

export const formatAdminStatValue = (
    value: number,
    variant: "percent" | "count" = "percent",
) => {
    if (variant === "count") {
        return String(value);
    }

    const sign = value > 0 ? "+" : "";
    return `${sign}${value}%`;
};

const formatPercentNumber = (value: number) => {
    const abs = Math.abs(value);
    const rounded = Math.round(abs * 10) / 10;

    return Number.isInteger(rounded)
        ? String(rounded)
        : rounded.toFixed(1).replace(".", ",");
};

export const formatAdminStatChange = (value: number, label: string) => {
    if (value === 0) {
        return `без изменений ${label}`;
    }

    const sign = value > 0 ? "+" : "−";
    return `${sign}${formatPercentNumber(value)}% ${label}`;
};
