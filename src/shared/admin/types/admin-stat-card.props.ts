export interface AdminStatCardProps {
    title: string;
    value: number;
    variant?: "percent" | "count";
    change?: {
        value: number;
        label: string;
    };
    className?: string;
}
