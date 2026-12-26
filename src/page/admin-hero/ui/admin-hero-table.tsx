import { AdminHeroTableProps } from "../types/admin-hero";
import { AdminTable } from "@/shared/admin";
import { AdminHeroRow, HERO_GRID } from "./admin-hero-row";

// DND Imports
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

const COLUMNS = [
    { header: "" },
    { header: "Номер" },
    { header: "Канал" },
    { header: "Сообщение" },
    { header: "Время" },
    { header: "Отметки" },
    { header: "Действия", align: "right" as const },
];

export const AdminHeroTable = ({ 
    items, 
    isLoading, 
    searchTerm,
    onDelete,
    onEdit,
    onReorder
}: AdminHeroTableProps) => {

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        // Если перетащили на другую позицию
        if (over && active.id !== over.id) {
            const oldIndex = items.findIndex((item) => item.id === active.id);
            const newIndex = items.findIndex((item) => item.id === over.id);
            
            // Вычисляем новый порядок
            const newItems = arrayMove(items, oldIndex, newIndex);
            
            // Вызываем функцию родителя (если она передана)
            if (onReorder) {
                onReorder(newItems);
            }
        }
    };

    return (
        <AdminTable
            columns={COLUMNS}
            gridClassName={HERO_GRID}
            isLoading={isLoading}
            itemsCount={items.length}
            searchTerm={searchTerm}
            minWidth="900px"
        >
            <DndContext 
                sensors={sensors} 
                collisionDetection={closestCenter} 
                onDragEnd={handleDragEnd}
                modifiers={[restrictToVerticalAxis]}
            >
                <SortableContext 
                    items={items.map(i => i.id)} 
                    strategy={verticalListSortingStrategy}
                    disabled={!!searchTerm} // При поиске список неполный, порядок не меняем
                >
                    {items.map((item) => (
                        <AdminHeroRow 
                            key={item.id}
                            {...item}
                            searchTerm={searchTerm}
                            onDelete={onDelete}
                            onEdit={onEdit}
                        />
                    ))}
                </SortableContext>
            </DndContext>
        </AdminTable>
    );
};
