import { Loader2 } from "lucide-react";

interface AdminLoadingProps {
    title?: string;
}

/**
 * RU: Компонент состояния загрузки для страниц админ-панели.
 * EN: Loading state component for admin pages.
 */
export const AdminLoading = ({
    title = "Загрузка данных...",
}: AdminLoadingProps) => {
    return (
        <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 text-ink">
            <Loader2 className="h-9 w-9 animate-spin text-accent" />
            <p className="text-sm text-muted">{title}</p>
        </div>
    );
};
