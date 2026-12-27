"use client"

import { AdminPageHeader, AdminInput, AdminSelect, AdminButton, AdminPagination, ADMIN_PAGINATION_PAGE_SIZE } from "@/shared/admin"
import { useState, useMemo, useEffect } from "react"
import { Plus, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"

// UI Components
import { getPaginatedItems, getTotalPages } from "@/shared/lib/pagination"

// Features
import { STATUS_OPTIONS } from "../config/status-options"
import { usePersonalSelectionTable } from "../api/use-personal-selection-table"
import { deleteSelection } from "../api/delete-selection"
import type { IPersonalSelection } from "../types/perosnal-selection.types"
import { useConfirm } from "@/shared/lib/confirm-dialog"
import { useToast } from "@/shared/lib/toast"
import { SITE_URL } from "@/shared/config/hosts"
import { useSelectionViews } from "../api/use-selection-views"
import { AdminSelectionTable } from "./admin-selection-table" // 👈 Импорт таблицы

export const AdminPersonalSelection = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { confirm } = useConfirm();
    const toast = useToast();

    // Состояния
    const [searchTerm, setSearchTerm] = useState("");
    const [status, setStatus] = useState<string | number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);

    // Загрузка данных
    const { data: personalSelect, isLoading: personalSelectLoading } = usePersonalSelectionTable();

    const { data: views } = useSelectionViews();

    // Логика фильтрации
    const filteredItems = personalSelect?.filter((item) => {
        // 1. Фильтр по поиску (название)
        const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
        
        // 2. Фильтр по статусу (если выбран)
        const matchesStatus = status ? item.status === status : true;

        return matchesSearch && matchesStatus;
    }) || [];

    // Постраничный вывод (клиент)
    const totalPages = useMemo(
        () => getTotalPages(filteredItems.length, ADMIN_PAGINATION_PAGE_SIZE),
        [filteredItems.length]
    );
    useEffect(() => {
        if (currentPage > totalPages && totalPages >= 1) setCurrentPage(totalPages);
    }, [totalPages, currentPage]);
    useEffect(() => setCurrentPage(1), [searchTerm, status]);
    const paginatedItems = useMemo(
        () => getPaginatedItems(filteredItems, Math.min(currentPage, totalPages || 1), ADMIN_PAGINATION_PAGE_SIZE),
        [filteredItems, currentPage, totalPages]
    );

    // Обработчики
    const handleCreate = () => {
        router.push('/admin/personal-selection/create');
    };

    const handleEdit = (id: string) => {
        router.push(`/admin/personal-selection/edit/${id}`);
    };

    const handleCopyLink = (slug: string) => {
        const link = `${SITE_URL}/personal-selection/${slug}`;
        navigator.clipboard.writeText(link);
    };

    const handleDelete = ({ id, number, title }: IPersonalSelection) =>
        confirm({
            title: "Удалить подборку?",
            description: `№${number}, «${title}». Ссылка у клиента перестанет открываться. Каналы и сделки останутся.`,
            confirmText: "Удалить",
            onConfirm: async () => {
                await deleteSelection(id);
                await queryClient.invalidateQueries({ queryKey: ['Admin Personal Selection Table'] });
                toast.success("Подборка удалена");
            },
        });

    return (
        <div>
            <AdminPageHeader
                title="Подборки"
                description="Персональные подборки каналов для клиентов"
                actions={
                    <AdminButton onClick={handleCreate}>
                        <Plus size={16} /> Создать подборку
                    </AdminButton>
                }
            />

            <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <AdminInput 
                    variant="alternative"
                    placeholder="Поиск по названию"
                    icon={<Search size={16} />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <AdminSelect 
                    variant="alternative"
                    placeholder="Выбрать статус"
                    options={STATUS_OPTIONS}
                    value={status}
                    onChange={setStatus}
                    isSearchable={false} 
                />
            </div>

            {/* Таблица */}
            <AdminSelectionTable 
                items={paginatedItems}
                isLoading={personalSelectLoading}
                searchTerm={searchTerm}
                onEdit={handleEdit}
                onCopyLink={handleCopyLink}
                views={views}
                onDelete={handleDelete}
                onCreateDeal={(id) => router.push(`/admin/deals/create?selection=${id}`)}
            />
            <AdminPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
            />
        </div>
    )
}