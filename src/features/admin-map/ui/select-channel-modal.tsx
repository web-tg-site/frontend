'use client'

import { useState } from "react";
import { X, Search, Loader2 } from "lucide-react";
import { useAdminChannels } from "@/page/admin-channels/api/use-admin-channels";

interface SelectChannelModalProps {
    onClose: () => void;
    // ВАЖНО: меняем тип, теперь принимаем весь объект канала (any или твой тип Channel)
    onSelect: (channel: any) => void; 
    existingChannelIds: number[];
}

export const SelectChannelModal = ({ onClose, onSelect, existingChannelIds }: SelectChannelModalProps) => {
    const [search, setSearch] = useState("");

    const { data: channels, isLoading: channelLoading } = useAdminChannels();

    const filteredChannels = channels ? channels.filter(c => 
        c.name.toLowerCase().includes(search.toLowerCase()) && 
        !existingChannelIds.includes(Number(c.id))
    ) : [];

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-overlay p-4 backdrop-blur-[2px]">
            <div className="w-[500px] max-w-full rounded-card bg-card shadow-float overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-4 border-b border-line flex justify-between items-center">
                    <h3 className="text-lg font-medium text-ink">Выберите канал</h3>
                    <button onClick={onClose} className="text-muted hover:text-ink">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4">
                    <div className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
                        <input 
                            type="text" 
                            placeholder="Поиск..." 
                            className="w-full rounded-field border border-line bg-surface-2 py-2.5 pr-4 pl-10 text-ink focus:border-accent focus:outline-none"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                        {channelLoading ? (
                            <div className="flex justify-center items-center py-10 text-ink">
                                <Loader2 className="animate-spin" />
                            </div>
                        ) : filteredChannels.length === 0 ? (
                            <div className="text-center text-muted py-4">
                                {channels ? 'Ничего не найдено' : 'Нет данных'}
                            </div>
                        ) : (
                            filteredChannels.map(channel => (
                                <div 
                                    key={channel.id}
                                    // ВАЖНО: передаем весь объект channel
                                    onClick={() => onSelect(channel)}
                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-surface-2 cursor-pointer transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-full bg-surface-2 overflow-hidden shrink-0">
                                        <img src={channel.image} alt="" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="text-ink font-medium">{channel.name}</div>
                                    <div className="ml-auto text-xs text-muted">ID: {channel.id}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};