'use client'

import { AdminPageTitle, AdminBackButton, AdminButton, AdminInput, AdminSelect } from "@/shared/admin"
import { useState } from "react"
import { Search } from "lucide-react"

// UI

// Entities & Types
import { ChannelRow, rubles } from "./channel-row"
import { AddChannelPageProps } from "../types/add-channel-page.props"

// Configs & Hooks
import { SUBSCRIBERS } from "@/page/admin-channels/config/subscribers"
import { useAdminCategories } from "@/page/admin-channels/api/use-admin-category"

export const AddChannelPage = ({
    onBack,
    channels,
    channelLoading,
    onAdd,
    onRemove,
    selectedChannels
}: AddChannelPageProps) => {
    
    // --- STATE ---
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string | number | null>(null);
    const [selectedSubscribers, setSelectedSubscribers] = useState<string | number | null>(null);

    // --- DATA ---
    const { data: categoryData, isLoading: categoryLoading } = useAdminCategories();
    const categories = categoryData || [];

    // --- LOGIC: FILTERING ---
    const filteredChannels = channels.filter(channel => {
        // 1. Поиск по имени
        const matchesSearch = channel.name.toLowerCase().includes(searchTerm.toLowerCase());

        // 2. Фильтр по категории
        let matchesCategory = true;
        if (selectedCategory) {
            const categoryObj = categories.find(cat => cat.value === selectedCategory);
            if (categoryObj) {
                matchesCategory = channel.category.name === categoryObj.label;
            }
        }

        // 3. Фильтр по подписчикам
        let matchesSubscribers = true;
        if (selectedSubscribers) {
            // Удаляем нецифровые символы и преобразуем в число
            const rawCount = String(channel.subscribers).replace(/\D/g, ''); 
            const count = Number(rawCount) || 0; 
            
            const range = selectedSubscribers as string;

            switch (range) {
                case '1k-5k': matchesSubscribers = count >= 1000 && count <= 5000; break;
                case '5k-10k': matchesSubscribers = count >= 5000 && count <= 10000; break;
                case '10k-50k': matchesSubscribers = count >= 10000 && count <= 50000; break;
                case '50k-100k': matchesSubscribers = count >= 50000 && count <= 100000; break;
                case '100k-500k': matchesSubscribers = count >= 100000 && count <= 500000; break;
                case '500k-1m': matchesSubscribers = count >= 500000 && count <= 1000000; break;
                case '1m+': matchesSubscribers = count >= 1000000; break;
                default: matchesSubscribers = true;
            }
        }

        return matchesSearch && matchesCategory && matchesSubscribers;
    });

    // --- LOGIC: TOGGLE SELECTION ---
    const handleToggle = (id: number) => {
        if (selectedChannels.includes(id)) {
            onRemove(id);
            return;
        }
        onAdd(id);
    };

    const picked = channels.filter((c) => selectedChannels.includes(c.id));
    const pickedTotal = picked.reduce((sum, c) => sum + c.price, 0);

    return (
        <div className="pb-24">
            <div className="mb-5 flex flex-wrap items-center gap-4">
                <AdminBackButton onClick={() => onBack()}><></></AdminBackButton>
                <AdminPageTitle title="Выбор каналов" className="mb-0" />
                <span className="text-sm text-muted">
                    Найдено {filteredChannels.length}
                </span>
            </div>

            {/* --- ФИЛЬТРЫ --- */}
            <div className="mb-5 grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <AdminInput
                    placeholder="Поиск по названию"
                    icon={<Search size={16} className="text-ink"/>}
                    variant="alternative"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <AdminSelect
                    variant="alternative"
                    placeholder="Тематика"
                    options={categories}
                    value={selectedCategory}
                    onChange={(val) => setSelectedCategory(val)}
                    isLoading={categoryLoading}
                    isSearchable={true}
                />
                <AdminSelect
                    variant="alternative"
                    placeholder="Подписчики"
                    options={SUBSCRIBERS}
                    value={selectedSubscribers}
                    onChange={(val) => setSelectedSubscribers(val)}
                />
            </div>

            {/* --- СЕТКА КАНАЛОВ --- */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {channelLoading ? (
                    Array.from({ length: 16 }).map((_, idx) => (
                        <div key={idx} className="h-16 animate-pulse rounded-2xl bg-card" />
                    ))
                ) : filteredChannels.length > 0 ? (
                    filteredChannels.map((c) => (
                        <ChannelRow
                            key={c.id}
                            channel={c}
                            selected={selectedChannels.includes(c.id)}
                            onClick={handleToggle}
                        />
                    ))
                ) : (
                    <div className="col-span-full py-10 text-center text-muted">
                        Каналы не найдены
                    </div>
                )}
            </div>

            {/* --- ИТОГ ВЫБОРА --- */}
            <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
                <div className="pointer-events-auto flex items-center gap-4 rounded-full bg-ink py-2 pr-2 pl-6 text-on-ink shadow-card">
                    <span className="text-sm">
                        Выбрано <b className="font-semibold">{picked.length}</b>
                        {picked.length > 0 && <> · {rubles(pickedTotal)}</>}
                    </span>
                    <AdminButton type="button" variant="secondary" className="rounded-full" onClick={() => onBack()}>
                        Готово
                    </AdminButton>
                </div>
            </div>
        </div>
    )
}
