'use client'

import { AdminCheckbox, AdminInput, AdminModal, AdminSelect } from "@/shared/admin"
import { useState, useEffect, useMemo } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { useQueryClient } from "@tanstack/react-query"
import { getErrorMessage } from "@/shared/utils"
import { createHero } from "../api/create-hero"
import { updateHero } from "../api/update-hero"
import { getHero } from "../api/get-hero"
import { useAdminChannels } from "@/page/admin-channels/api/use-admin-channels"

interface HeroFormProps {
    /** Какую запись правим; без него создаём новую. */
    id?: number;
    onClose: () => void;
}

interface HeroFormInputs {
    channelId: string | number; // Теперь это ID выбранного канала
    message: string;
    time: string;
    isPinned: boolean;
    isVerified: boolean;
}

export const HeroForm = ({ id, onClose }: HeroFormProps) => {
    const queryClient = useQueryClient();

    // 1. Загружаем список всех каналов для селекта
    const { data: channelsData, isLoading: channelsLoading } = useAdminChannels();
    
    // 2. Преобразуем каналы в формат опций для селекта
    const channelOptions = useMemo(() => {
        if (!channelsData) return [];
        return channelsData.map(channel => ({
            value: channel.id,
            label: channel.name, // Название канала будет в списке
            keywords: String(channel.id) // Добавляем ID в ключевые слова для поиска по ID тоже
        }));
    }, [channelsData]);

    const [isFetching, setIsFetching] = useState(Boolean(id));

    const { 
        control, 
        handleSubmit, 
        setError, 
        reset,
        formState: { errors, isSubmitting }
    } = useForm<HeroFormInputs>({
        defaultValues: {
            channelId: '',
            message: '',
            time: '',
            isPinned: false,
            isVerified: false
        },
        mode: 'onChange'
    });

    useEffect(() => {
        if (!id) return;
        getHero(String(id))
            .then(({ channelId, message, time, isPinned, isVerified }) =>
                reset({ channelId, message, time, isPinned, isVerified }))
            .catch((error) => setError("root", { message: getErrorMessage(error) ?? undefined }))
            .finally(() => setIsFetching(false));
    }, [id, reset, setError]);

    const onSubmit: SubmitHandler<HeroFormInputs> = async (data) => {
        const payload = { ...data, channelId: Number(data.channelId) };
        try {
            await (id ? updateHero(id, payload) : createHero(payload));
            queryClient.invalidateQueries({ queryKey: ['Admin Hero Table'] });
            onClose();
        } catch (error) {
            setError("root", { type: "server", message: getErrorMessage(error) ?? undefined });
        }
    };

    const submit = handleSubmit(onSubmit);

    return (
        <AdminModal
            isOpen
            title={id ? "Запись первого экрана" : "Добавить на первый экран"}
            error={errors.root?.message}
            loading={isSubmitting || isFetching}
            confirmText={id ? "Сохранить" : "Создать"}
            onConfirm={submit}
            onClose={onClose}
        >
            <form onSubmit={submit}>
                <div className="grid gap-4">
                    
                    {/* ВЫБОР КАНАЛА */}
                    <Controller
                        control={control}
                        name="channelId"
                        rules={{ required: "Выберите канал" }}
                        render={({ field }) => (
                            <AdminSelect 
                                placeholder="Выберите канал"
                                options={channelOptions} // Опции из API
                                value={field.value}
                                onChange={field.onChange}
                                error={errors.channelId?.message}
                                isLoading={channelsLoading}
                                isSearchable={true} // Включаем поиск
                            />
                        )}
                    />

                    {/* ВРЕМЯ */}
                    <Controller
                        control={control}
                        name="time"
                        rules={{ required: "Укажите время" }}
                        render={({ field }) => (
                            <AdminInput 
                                {...field}
                                placeholder="Время (например 12:00)"
                                error={errors.time?.message}
                            />
                        )}
                    />

                    {/* СООБЩЕНИЕ */}
                    <div>
                        <Controller
                            control={control}
                            name="message"
                            rules={{ required: "Введите рекламное сообщение" }}
                            render={({ field }) => (
                                <AdminInput 
                                    {...field}
                                    placeholder="Рекламный текст / Заголовок"
                                    error={errors.message?.message}
                                />
                            )}
                        />
                    </div>

                    {/* ЧЕКБОКСЫ */}
                    <div className="mt-2 grid gap-4">
                        <Controller
                            control={control}
                            name="isPinned"
                            render={({ field }) => (
                                <AdminCheckbox 
                                    label="Закрепить канал"
                                    checked={field.value}
                                    onChange={(checked) => field.onChange(checked)}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="isVerified"
                            render={({ field }) => (
                                <AdminCheckbox 
                                    label="Верифицирован (галочка)"
                                    checked={field.value}
                                    onChange={(checked) => field.onChange(checked)}
                                />
                            )}
                        />
                    </div>

                </div>
                <button type="submit" hidden />
            </form>
        </AdminModal>
    )
}