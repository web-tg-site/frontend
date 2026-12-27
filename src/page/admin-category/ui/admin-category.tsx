'use client'

import { AdminPageHeader, AdminButton, AdminInput, AdminPagination, ADMIN_PAGINATION_PAGE_SIZE } from "@/shared/admin"
import { useState, useMemo, useEffect } from "react"
import { Plus, Search } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query" // 👈 Для обновления данных

import { getPaginatedItems, getTotalPages } from "@/shared/lib/pagination"

import { useAdminCategoriesTable } from "../api/use-admin-categories-table"
import { CatalogTabs } from "@/widgets/catalog-tabs"
import { useToast } from "@/shared/lib/toast"
import { getErrorMessage } from "@/shared/utils"
import { CategoryForm } from "@/features/category-form"
import { AdminCategoriesTable } from "./admin-categories-table"
import { deleteCategory } from "../api/delete-category"
import { useConfirm } from "@/shared/lib/confirm-dialog"

export const AdminCategory = ({
    type="admin"
}: {
    type?: 'admin' | 'moderation'
}) => {
    const queryClient = useQueryClient();
    const { confirm } = useConfirm();
    const toast = useToast();

    // 1. Получаем данные
    const { data: categoryData, isLoading: categoryLoading } = useAdminCategoriesTable()
    
    const [editedId, setEditedId] = useState<number | 'new' | null>(null)

    // 2. Состояние поиска и страницы
    const [searchTerm, setSearchTerm] = useState("")
    const [currentPage, setCurrentPage] = useState(1)

    // 3. Фильтрация данных
    const filteredItems = categoryData?.filter(category => 
        category.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || []

    // 4. Постраничный вывод (клиент)
    const totalPages = useMemo(
        () => getTotalPages(filteredItems.length, ADMIN_PAGINATION_PAGE_SIZE),
        [filteredItems.length]
    )
    useEffect(() => {
        if (currentPage > totalPages && totalPages >= 1) setCurrentPage(totalPages)
    }, [totalPages, currentPage])
    useEffect(() => setCurrentPage(1), [searchTerm])
    const paginatedItems = useMemo(
        () => getPaginatedItems(filteredItems, Math.min(currentPage, totalPages || 1), ADMIN_PAGINATION_PAGE_SIZE),
        [filteredItems, currentPage, totalPages]
    )

    // 5. Обработчики действий
    const handleEdit = (id: number | string) => {
        setEditedId(Number(id));
    }

    const handleDelete = (id: number | string) => {
        confirm({
            title: "Удаление категории",
            description: "Вы уверены, что хотите удалить эту категорию? Это действие необратимо.",
            confirmText: "Удалить",
            cancelText: "Отмена",
            onConfirm: async () => {
                try {
                    await deleteCategory(Number(id));
                    queryClient.invalidateQueries({ queryKey: ["Admin Categories Table"] });
                } catch (error) {
                    toast.error(getErrorMessage(error));
                }
            }
        });
    }

    return (
        <div>
            <AdminPageHeader
                title="Каталог"
                description="Категории каналов: название, иконка и цвет"
                actions={type === 'admin' && (
                    <AdminButton onClick={() => setEditedId('new')}>
                        <Plus size={16} /> Добавить категорию
                    </AdminButton>
                )}
            />
            <CatalogTabs readOnly={type !== 'admin'} />

            <div className="mb-4">
                <AdminInput 
                    variant="alternative"
                    icon={<Search size={16}/>}
                    placeholder="Поиск по названию..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <AdminCategoriesTable 
                items={paginatedItems}
                isLoading={categoryLoading}
                searchTerm={searchTerm}
                onEdit={handleEdit}
                onDelete={handleDelete}
                withActions={type === 'admin'}
            />
            {editedId && (
                <CategoryForm id={editedId === 'new' ? undefined : editedId} onClose={() => setEditedId(null)} />
            )}
            <AdminPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
            />
        </div>
    )
}