'use client'

import { AdminButton, AdminPageHeader, AdminInput } from "@/shared/admin"
import { useState, useEffect } from "react"
import { Plus, Search } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"

import { useConfirm } from "@/shared/lib/confirm-dialog"

import { useAdminHero } from "../api/use-admin-hero"
import { deleteHero } from "../api/delete-hero"
import { CatalogTabs } from "@/widgets/catalog-tabs"
import { useToast } from "@/shared/lib/toast"
import { getErrorMessage } from "@/shared/utils"
import { HeroForm } from "@/features/hero-form"
import { AdminHeroTable } from "./admin-hero-table"
import { HeroChannelViewDto } from "../types/admin-hero" // Импортируем DTO
import { reorderHero } from "../api/reorder-hero"

export const AdminHero = () => {
    const queryClient = useQueryClient();
    const { confirm } = useConfirm();
    const toast = useToast();

    // Data Fetching
    const { data: heroChannels, isLoading } = useAdminHero();
    
    // --- LOCAL STATE ---
    // Строгая типизация через DTO
    const [localItems, setLocalItems] = useState<HeroChannelViewDto[]>([]);
    const [editedId, setEditedId] = useState<number | 'new' | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Синхронизация с сервером
    useEffect(() => {
        if (heroChannels) {
            setLocalItems(heroChannels);
        }
    }, [heroChannels]);

    // Фильтрация
    const filteredItems = localItems.filter(item => {
        const lowerTerm = searchTerm.toLowerCase();
        return (
            item.message.toLowerCase().includes(lowerTerm) || 
            String(item.channelId).includes(lowerTerm)
        );
    });

    // --- ЛОГИКА REORDER ---
    const handleReorder = async (newItems: HeroChannelViewDto[]) => {
        const previousItems = [...localItems];
        setLocalItems(newItems);
        try {
            await reorderHero(newItems.map((item) => item.id));
        } catch (error) {
            toast.error(getErrorMessage(error));
            setLocalItems(previousItems);
        }
    };

    const handleDelete = (id: number) => {
        confirm({
            title: "Убрать канал с первого экрана?",
            description: "Канал перестанет отображаться в рекомендациях.",
            confirmText: "Удалить",
            cancelText: "Отмена",
            onConfirm: async () => {
                try {
                    await deleteHero(id);
                    queryClient.invalidateQueries({ queryKey: ['Admin Hero Table'] });
                } catch (e) {
                    toast.error(getErrorMessage(e));
                }
            }
        });
    };

    return (
        <div>
            <AdminPageHeader
                title="Каталог"
                description="Каналы на первом экране сайта. Порядок меняется перетаскиванием"
                actions={
                    <AdminButton onClick={() => setEditedId('new')}>
                        <Plus size={16} /> Добавить канал
                    </AdminButton>
                }
            />
            <CatalogTabs />

            <div className="mb-4 w-full max-w-[400px]">
                <AdminInput 
                    placeholder="Поиск по сообщению или ID"
                    icon={<Search size={16} />}
                    variant="alternative"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <AdminHeroTable 
                items={filteredItems}
                isLoading={isLoading}
                searchTerm={searchTerm}
                onDelete={handleDelete}
                onEdit={(id) => setEditedId(Number(id))}
                onReorder={handleReorder}
            />
            {editedId && (
                <HeroForm id={editedId === 'new' ? undefined : editedId} onClose={() => setEditedId(null)} />
            )}
        </div>
    )
}