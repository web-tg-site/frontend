'use client'

import { AdminButton, AdminPageHeader, AdminSectionHeader, AdminInput, AdminSelect, AdminPagination, ADMIN_PAGINATION_PAGE_SIZE } from "@/shared/admin"
import { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Plus, Search } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"

import { getPaginatedItems, getTotalPages } from "@/shared/lib/pagination"
import { useConfirm } from "@/shared/lib/confirm-dialog"

import { ROLES_OPTION } from "../config/roles-option"
import { useAdminTable } from "../api/use-admin-table"
import { deleteAdmin } from "../api/delete-admin"
import { updateAdminRole } from "../api/update-admin-role"
import { SettingsTabs } from "@/widgets/settings-tabs"
import { useToast } from "@/shared/lib/toast"
import { getErrorMessage } from "@/shared/utils"
import { AdminRolesTable } from "./admin-roles-table"
import { EditEmailModal } from "./edit-email-modal"
import type { AdminRoleUser } from "../types/admin-roles"

export const AdminRoles = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { confirm } = useConfirm();
    const toast = useToast();

    // Загрузка данных
    const { data: admins, isLoading: adminLoading } = useAdminTable();
    const rawAdmins = admins || [];

    // Стейты
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRole, setSelectedRole] = useState<string | number | null>(null);
    const [editedUser, setEditedUser] = useState<AdminRoleUser | null>(null);
    const [currentPage, setCurrentPage] = useState(1);

    // Фильтрация
    const filteredAdmins = rawAdmins.filter((user) => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = selectedRole ? user.role === selectedRole : true;
        return matchesSearch && matchesRole;
    });

    // Постраничный вывод (клиент)
    const totalPages = useMemo(
        () => getTotalPages(filteredAdmins.length, ADMIN_PAGINATION_PAGE_SIZE),
        [filteredAdmins.length]
    );
    useEffect(() => {
        if (currentPage > totalPages && totalPages >= 1) setCurrentPage(totalPages);
    }, [totalPages, currentPage]);
    useEffect(() => setCurrentPage(1), [searchTerm, selectedRole]);
    const paginatedAdmins = useMemo(
        () => getPaginatedItems(filteredAdmins, Math.min(currentPage, totalPages || 1), ADMIN_PAGINATION_PAGE_SIZE),
        [filteredAdmins, currentPage, totalPages]
    );

    // Обработчик удаления
    const handleDelete = (id: number) => {
        const user = rawAdmins.find(u => u.id === id);
        confirm({
            title: "Удалить участника?",
            description: `Вы действительно хотите удалить ${user?.name || 'пользователя'}?`,
            confirmText: "Удалить",
            onConfirm: async () => {
                try {
                    await deleteAdmin(id);
                    queryClient.invalidateQueries({ queryKey: ['Admin Table'] });
                } catch(e) {
                    toast.error(getErrorMessage(e));
                }
            }
        });
    }

    // Обработчик смены роли
    const handleRoleChange = async (id: number, newRole: string) => {
        try {
            await updateAdminRole(id, newRole);
            queryClient.invalidateQueries({ queryKey: ['Admin Table'] });
            // Могли поменять роль себе: меню и разделы зависят от неё
            queryClient.invalidateQueries({ queryKey: ['admin-profile'] });
            toast.success('Роль изменена');
        } catch (e) {
            toast.error(getErrorMessage(e));
        }
    }

    return (
        <div>
            <AdminPageHeader title="Настройки" />
            <SettingsTabs />
            <AdminSectionHeader
                className="mb-4"
                title="Пользователи и роли"
                description="Менеджер ведёт заявки, свои сделки и подборки. Суперадмин управляет всем, кроме финансов. Финансы видит только основатель."
                actions={
                    <AdminButton onClick={() => router.push('/admin/roles/create')}>
                        <Plus size={16} /> Добавить участника
                    </AdminButton>
                }
            />

            {admins && !admins.some((user) => user.role === 'founder') && (
                <p className="mb-4 rounded-card bg-warning-soft px-5 py-4 text-[15px] text-warning">
                    Основатель ещё не назначен, поэтому раздел «Финансы» никому не виден.
                    Выберите себе роль «Основатель». После этого назначать основателей сможет только основатель.
                </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 mb-4 gap-2">
                <div className="sm:col-span-1 xl:col-span-3">
                    <AdminInput 
                        placeholder="Поиск"
                        variant="alternative"
                        icon={<Search size={16} />}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                {/* Фильтр сверху (обычный, с очисткой) */}
                <AdminSelect 
                    placeholder="Выбрать роль"
                    options={ROLES_OPTION}
                    value={selectedRole}
                    onChange={setSelectedRole}
                    variant="alternative"
                />
            </div>

            <AdminRolesTable 
                items={paginatedAdmins}
                isLoading={adminLoading}
                searchTerm={searchTerm}
                onEditEmail={setEditedUser}
                onDelete={handleDelete}
                onRoleChange={handleRoleChange}
            />
            {editedUser && (
                <EditEmailModal user={editedUser} onClose={() => setEditedUser(null)} />
            )}
            <AdminPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
            />
        </div>
    )
}