'use client'

import { AdminColorPicker, AdminFormGroup, AdminInput, AdminModal, AdminSelect } from "@/shared/admin"
import { useEffect, useState } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { getErrorMessage } from "@/shared/utils"

import { getBigIconList } from "../config/icon-list"
import { createCategory } from "../api/create-category"
import { updateCategory } from "../api/update-category"
import { getCategory } from '../api/get-category'
import { useQueryClient } from "@tanstack/react-query"

interface CategoryFormData {
    name: string;
    icon: string;
    color: string;
}

interface CategoryFormProps {
    /** Какую категорию правим; без него создаём новую. */
    id?: number;
    onClose: () => void;
}

export const CategoryForm = ({ id, onClose }: CategoryFormProps) => {
    const queryClient = useQueryClient();
    const iconOptions = getBigIconList()
    
    const [isFetching, setIsFetching] = useState(Boolean(id));

    const { 
        control, 
        handleSubmit, 
        setError, 
        clearErrors,
        reset,
        formState: { errors, isSubmitting } 
    } = useForm<CategoryFormData>({
        defaultValues: {
            name: "",
            icon: "",
            color: "" 
        },
        mode: "onChange"
    })

    useEffect(() => {
        if (!id) return
        getCategory(id)
            .then(({ name, icon, color }) => reset({ name, icon, color }))
            .catch((error) => setError("root", { message: getErrorMessage(error) ?? undefined }))
            .finally(() => setIsFetching(false))
    }, [id, reset, setError])

    const onSubmit: SubmitHandler<CategoryFormData> = async (data) => {
        try {
            clearErrors("root")
            await (id ? updateCategory(id, data) : createCategory(data))
            queryClient.invalidateQueries({ queryKey: ['Admin Categories Table'] })
            queryClient.invalidateQueries({ queryKey: ['Admin category'] })
            onClose()
        } catch (error) {
            setError("root", { type: "server", message: getErrorMessage(error) ?? undefined })
        }
    }

    const submit = handleSubmit(onSubmit)

    return (
        <AdminModal
            isOpen
            title={id ? "Изменить категорию" : "Новая категория"}
            error={errors.root?.message}
            loading={isSubmitting || isFetching}
            confirmText={id ? "Сохранить" : "Создать"}
            onConfirm={submit}
            onClose={onClose}
        >
            <form onSubmit={submit}>
                <div className="grid gap-5">
                    <AdminFormGroup title="Название">
                        <Controller
                            control={control}
                            name="name"
                            rules={{ required: "Введите название" }}
                            render={({ field }) => (
                                <AdminInput placeholder="Название" {...field} error={errors.name?.message} />
                            )}
                        />
                    </AdminFormGroup>

                    <AdminFormGroup title="Иконка">
                        <Controller
                            control={control}
                            name="icon"
                            rules={{ required: "Выберите иконку" }}
                            render={({ field }) => (
                                <AdminSelect 
                                    placeholder="Выберите иконку..."
                                    options={iconOptions}
                                    value={field.value} 
                                    onChange={field.onChange}
                                    error={errors.icon?.message}
                                    isSearchable={true}
                                />
                            )}
                        />
                    </AdminFormGroup>

                    <AdminFormGroup title="Цвет">
                        <Controller
                            control={control}
                            name="color"
                            rules={{ 
                                required: "Выберите цвет",
                                pattern: {
                                    value: /^#([0-9A-F]{3}){1,2}$/i,
                                    message: "Некорректный HEX код"
                                }
                            }}
                            render={({ field }) => (
                                <AdminColorPicker 
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.color?.message}
                                />
                            )}
                        />
                    </AdminFormGroup>

                </div>
                <button type="submit" hidden />
            </form>
        </AdminModal>
    )
}