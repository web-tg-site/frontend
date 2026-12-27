// Определяем статусы (должны совпадать со строками, которые присылает бэкенд)
export enum PersonalSelectionStatus {
    send = 'send',
    draft = 'draft',
    agreed = 'agreed',
    archive = 'archive'
}

export interface IPersonalSelection {
    id: string;
    number: number;
    title: string;      // Название компании
    total: string; // Итоговая цена
    status: PersonalSelectionStatus;
    slug: string;
}

/** Сколько раз клиент открывал подборку и когда в последний раз */
export interface SelectionViews {
    views: number;
    lastAt: string;
}

export interface AdminSelectionTableProps {
    items: IPersonalSelection[];
    isLoading?: boolean;
    searchTerm?: string;
    onEdit?: (id: string) => void;
    views?: Record<string, SelectionViews>;
    onCopyLink?: (slug: string) => void;
    onCreateDeal?: (id: string) => void;
    onDelete?: (item: IPersonalSelection) => void;
}