'use client'

import { AdminPageHeader, AdminButton } from "@/shared/admin"
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Plus, Save, X } from "lucide-react"; 

import { MapResponse } from "@/shared/types"; 
import { useConfirm } from "@/shared/lib/confirm-dialog";

import { CatalogTabs } from "@/widgets/catalog-tabs";
import { useToast } from "@/shared/lib/toast";
import { getErrorMessage } from "@/shared/utils";
import { useAdminMapMutations, useGetAdminMap } from "../api/use-get-admin-map";
import { SelectChannelModal } from "./select-channel-modal";
import { UpdateMapPinPayload } from "../types";

export const AdminMap = () => {
    const { confirm } = useConfirm();
    const toast = useToast();
    const { data: serverMap, isLoading: mapLoading } = useGetAdminMap();
    const { updatePositions, deletePin, addPin } = useAdminMapMutations();

    const [pins, setPins] = useState<MapResponse[]>([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    
    // Drag & Drop
    const [draggingId, setDraggingId] = useState<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Загрузка данных
    useEffect(() => {
        if (serverMap) {
            setPins(serverMap);
        }
    }, [serverMap]);

    // --- Drag Logic ---
    const handleMouseDown = (e: React.MouseEvent, id: number) => {
        if ((e.target as HTMLElement).closest('button')) return;
        
        e.stopPropagation();
        e.preventDefault();
        setDraggingId(id);
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (draggingId === null || !containerRef.current) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        let x = e.clientX - containerRect.left;
        let y = e.clientY - containerRect.top;

        // Clamp
        x = Math.max(0, Math.min(x, containerRect.width));
        y = Math.max(0, Math.min(y, containerRect.height));

        const leftPercent = (x / containerRect.width) * 100;
        const topPercent = (y / containerRect.height) * 100;

        setPins((prev) => prev.map(pin => 
            pin.id === draggingId 
                ? { ...pin, left: leftPercent, top: topPercent } 
                : pin
        ));
    };

    const handleMouseUp = () => {
        setDraggingId(null);
    };

    useEffect(() => {
        if (draggingId !== null) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [draggingId]);

    // --- Actions ---

    const handleSave = () => {
        const updates: UpdateMapPinPayload[] = pins.map(p => ({
            id: p.id,
            channelId: p.channelId,
            left: Number(p.left.toFixed(4)),
            top: Number(p.top.toFixed(4))
        }));
        updatePositions.mutate(updates, {
            onSuccess: () => toast.success("Карта сохранена"),
            onError: (error) => toast.error(getErrorMessage(error)),
        });
    };

     const handleDelete = (id: number) => {
        const pinToDelete = pins.find(p => p.id === id);
        const channelName = pinToDelete?.channel?.name || "этот канал";

        confirm({
            title: "Убрать канал с карты?",
            description: `“${channelName}”`,
            confirmText: "Удалить",
            cancelText: "Отменить",
            onConfirm: () => {
                deletePin.mutate(id);
                setPins(prev => prev.filter(p => p.id !== id));
            }
        });
    };

    const handleAddChannel = async (channel: any) => {
        setIsAddModalOpen(false);

        try {
            const newMapItem = await addPin.mutateAsync({
                channelId: channel.id,
                left: 50,
                top: 50
            });

            const newPinLocal: MapResponse = {
                ...newMapItem,
                channel: newMapItem.channel || channel 
            };

            setPins(prev => [...prev, newPinLocal]);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    };

    if (mapLoading && pins.length === 0) return <div className="p-10 text-muted">Загрузка карты...</div>;

    return (
        <div className="w-full">
            <AdminPageHeader
                title="Каталог"
                description="Карта на сайте: перетащите метки и нажмите «Сохранить»"
                className="mb-6"
                actions={
                    <>
                        <AdminButton variant="secondary" onClick={() => setIsAddModalOpen(true)}>
                            <Plus size={16} /> Добавить канал
                        </AdminButton>
                        <AdminButton onClick={handleSave} loading={updatePositions.isPending}>
                            <Save size={16} /> Сохранить
                        </AdminButton>
                    </>
                }
            />
            <CatalogTabs />

            <div className="relative w-full overflow-hidden rounded-card bg-[#1A1A1A] shadow-card">
                <div 
                    ref={containerRef}
                    className="relative w-full select-none"
                >
                    <Image
                        src="/map.png"
                        alt="Region Map"
                        width={1200} 
                        height={675}
                        priority
                        className="w-full h-auto block pointer-events-none opacity-50"
                        draggable={false}
                    />

                    {pins.map((pin) => (
                        <div
                            key={pin.id}
                            onMouseDown={(e) => handleMouseDown(e, pin.id)}
                            className="absolute z-20 group"
                            style={{
                                top: `${pin.top}%`,
                                left: `${pin.left}%`,
                                // --- FIX POSITION ---
                                // translate(-50%) центрирует по горизонтали (убирает сдвиг вправо/влево)
                                // translate(-95%) поднимает пин так, что курсор оказывается на его острие
                                transform: 'translate(-50%, -95%)', 
                                cursor: draggingId === pin.id ? 'grabbing' : 'grab'
                            }}
                        >
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(pin.id);
                                }}
                                className="absolute -top-3 -right-3 z-50 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md transform scale-75 group-hover:scale-100"
                                title="Удалить"
                            >
                                <X size={14} />
                            </button>

                            <div className={`
                                relative w-12 h-12 sm:w-16 sm:h-16 
                                rotate-45 rounded-full rounded-br-none 
                                border-[3px] shadow-xl overflow-hidden
                                transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                                bg-[#0088FF]
                                ${draggingId === pin.id 
                                    ? 'scale-110 border-white z-40 shadow-2xl' 
                                    : 'scale-75 hover:scale-100 border-white/20 hover:border-white z-20'}
                            `}>
                                <div className="w-full h-full -rotate-45 overflow-hidden rounded-full bg-white shadow-inner">
                                    <img 
                                        src={pin.channel?.image || '/placeholder.png'} 
                                        alt={pin.channel?.name || 'CH'} 
                                        className="w-full h-full object-cover pointer-events-none" 
                                    />
                                </div>
                            </div>
                            
                            <div className={`
                                absolute top-[120%] left-1/2 -translate-x-1/2 
                                bg-black/80 text-white text-[10px] sm:text-xs font-medium px-2 py-1 rounded-md 
                                whitespace-nowrap shadow-lg backdrop-blur-sm pointer-events-none
                                transition-all duration-200
                                ${draggingId === pin.id ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'}
                            `}>
                                {pin.channel?.name}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {isAddModalOpen && (
                <SelectChannelModal 
                    onClose={() => setIsAddModalOpen(false)}
                    onSelect={handleAddChannel}
                    existingChannelIds={pins.map(p => p.channelId)}
                />
            )}
        </div>
    )
}