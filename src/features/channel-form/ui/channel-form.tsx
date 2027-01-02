'use client'

import { AdminPageTitle, AdminButton, AdminFormCard, AdminInput, AdminSelect, AdminTextarea, AdminField, AdminChoiceChips, AdminTagsInput } from "@/shared/admin"
import { useState, useEffect } from "react"
import { useForm, Controller, useFieldArray, SubmitHandler } from "react-hook-form"
import axios, { isAxiosError } from "axios"
import { BarChart3, Plus, Radio, Trash2, Users, Wallet } from "lucide-react"
import { AvatarPicker } from "./avatar-picker"
import { cn } from "@/shared/utils"
import { SocialPicker } from "./social-picker"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"

// UI Components

// Types & Utils
import { ChannelFormProps } from "../types/channel-form.props"
import { useAdminCategories } from "@/page/admin-channels/api/use-admin-category"
import { FORMAT_OPTIONS } from "../config/format-options"

// API
import { createChannel } from "../api/create-channel"
import { updateChannel } from "../api/update-channel"
import { getChannel } from "../api/get-channel"
import { CreateChannelForm } from "../types/create-channel-form"
import { setChannelOwners } from "../api/set-channel-owners"
import { OwnersSection } from "./owners-section"
import { useChannelOwners } from "@/entities/crm"
import { useToast } from "@/shared/lib/toast"

export const ChannelForm = ({
    type='create',
    id
}: ChannelFormProps) => {
    const queryClient = useQueryClient();
    const router = useRouter();
    
    const { data: categoryData, isLoading: categoryLoading } = useAdminCategories();
    const categoryOptions = categoryData || []; 
    
    const toast = useToast();
    const { data: owners = [], isLoading: ownersLoading } = useChannelOwners();
    // null — список админов не трогали, берём сохранённый
    const [pickedOwners, setPickedOwners] = useState<number[] | null>(null);
    const ownerIds = pickedOwners ?? owners.filter((owner) => owner.channels.some((channel) => channel.id === id)).map((owner) => owner.id);

    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(type === 'edit');
    const [initialImageUrl, setInitialImageUrl] = useState<string | null>(null);

    const { control, handleSubmit, getValues, trigger, setError, clearErrors, reset, watch, formState: { errors } } = useForm<CreateChannelForm>({
        defaultValues: {
            name: '',
            description: '',
            subscribers: '',
            coast: '',
            categoryId: '',
            socialType: 'telegram',
            image: null,
            lectureHall: {
                activePercentage: '',
                statsData: { likes: '', comments: '', reposts: '' },
                interestsItems: [],
                geographyItems: [{ name: '', percent: '' }],
                consumption: '',
                howRead: '',
                reaction: '',
                frequency: ''
            },
            content: {
                formats: [],
                stats: { overallCoverage: '', monthlyCoverage: '', er: '' }
            },
            priceAdd: { advertisement: '', integration: '', repost: '' }
        },
        mode: 'onChange'
    });

    const { fields: geoFields, append: appendGeo, remove: removeGeo } = useFieldArray({
        control,
        name: "lectureHall.geographyItems"
    });

    // --- ЗАГРУЗКА ДАННЫХ ПРИ РЕДАКТИРОВАНИИ ---
    useEffect(() => {
        const fetchChannelData = async () => {
            if (type === 'edit' && id) {
                try {
                    setIsFetching(true);
                    const data = await getChannel(id);

                    setInitialImageUrl(data.image);

                    reset({
                        name: data.name,
                        categoryId: data.categoryId,
                        socialType: data.socialType,
                        image: data.image,
                        description: data.description,
                        subscribers: String(data.subscribers),
                        coast: String(data.coast),
                        lectureHall: {
                            ...data.lectureHall,
                            activePercentage: String(data.lectureHall.activePercentage),
                            statsData: {
                                likes: String(data.lectureHall.statsData.likes),
                                comments: String(data.lectureHall.statsData.comments),
                                reposts: String(data.lectureHall.statsData.reposts),
                            },
                            interestsItems: data.lectureHall.interestsItems.map((item: string) => ({ value: item })),
                            geographyItems: data.lectureHall.geographyItems.map((item: { name: string; percent: number }) => ({
                                name: item.name,
                                percent: String(item.percent)
                            })),
                            consumption: data.lectureHall.consumption,
                            howRead: data.lectureHall.howRead,
                            reaction: data.lectureHall.reaction,
                            frequency: data.lectureHall.frequency
                        },
                        content: {
                            formats: data.content.formats,
                            stats: data.content.stats
                        },
                        priceAdd: data.priceAdd
                    });
                } catch (error) {
                    console.error("Ошибка при получении данных канала", error);
                    alert("Не удалось загрузить данные канала");
                    router.push('/admin/channels');
                } finally {
                    setIsFetching(false);
                }
            }
        };

        fetchChannelData();
    }, [type, id, reset, router]);


    // --- ХЕЛПЕРЫ ВАЛИДАЦИИ ---
    const handleNumberInput = (val: string, onChange: (val: string) => void) => {
        // Пробелы по тысячам показывает поле, в форму уходят только цифры
        onChange(val.replace(/\D/g, ''));
    };

    const validateStatsSum = () => {
        const likes = Number(getValues('lectureHall.statsData.likes') || 0);
        const comments = Number(getValues('lectureHall.statsData.comments') || 0);
        const reposts = Number(getValues('lectureHall.statsData.reposts') || 0);
        const total = likes + comments + reposts;
        if (total !== 100) return `Сумма ${total}% (нужно 100%)`;
        return true;
    };

    const handleStatsChange = (val: string, onChange: (val: string) => void) => {
        handleNumberInput(val, async (newValue) => {
            onChange(newValue);
            await trigger(['lectureHall.statsData.likes', 'lectureHall.statsData.comments', 'lectureHall.statsData.reposts']);
        });
    }

    // --- ОТПРАВКА ФОРМЫ ---
    const onSubmit: SubmitHandler<CreateChannelForm> = async (data) => {
        try {
            setIsLoading(true);
            clearErrors("root");
            let imageUrl = "";

            if (data.image && data.image instanceof File) {
                const formData = new FormData();
                formData.append("file", data.image);
                try {
                    const { data: uploadData } = await axios.post('/api/upload-images/avatar-telegram', formData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                    });
                    imageUrl = uploadData.url;
                    if (type === 'edit' && initialImageUrl) {
                        axios.post('/api/delete-image', { url: initialImageUrl }).catch(console.error);
                    }
                } catch {
                    setError("image", { type: "manual", message: "Не удалось загрузить изображение" });
                    setIsLoading(false);
                    return;
                }
            } else if (typeof data.image === 'string') {
                imageUrl = data.image;
            }

            const payload = {
                ...data,
                categoryId: Number(data.categoryId),
                image: imageUrl,
                lectureHall: {
                    ...data.lectureHall,
                    activePercentage: Number(data.lectureHall.activePercentage),
                    statsData: {
                        likes: Number(data.lectureHall.statsData.likes),
                        comments: Number(data.lectureHall.statsData.comments),
                        reposts: Number(data.lectureHall.statsData.reposts),
                    },
                    interestsItems: data.lectureHall.interestsItems.map(i => i.value).filter(Boolean),
                    geographyItems: data.lectureHall.geographyItems.map(g => ({
                        name: g.name,
                        percent: Number(g.percent)
                    }))
                }
            };

            let channelId = Number(id);
            if (type === 'create') {
                channelId = (await createChannel(payload)).data.id;
            } else {
                if (id) await updateChannel(channelId, payload);
                else throw new Error("ID канала не найден");
            }
            if (pickedOwners) {
                // Канал уже сохранён: повторная отправка формы создала бы второй
                await setChannelOwners(channelId, pickedOwners).catch(() =>
                    toast.error("Канал сохранён, а админа привязать не удалось. Откройте канал и добавьте его ещё раз")
                );
                queryClient.invalidateQueries({ queryKey: ['crm'] });
            }

            queryClient.invalidateQueries({ queryKey: ['Admin Channel'] });
            router.push('/admin/channels');

        } catch (error) {
            console.error(error);
            if (isAxiosError(error) && error.response) {
                const errorMessage = Array.isArray(error.response.data.message) 
                    ? error.response.data.message.join(', ') 
                    : error.response.data.message || "Ошибка сохранения";
                setError("root", { type: "server", message: errorMessage });
            } else {
                setError("root", { type: "server", message: "Произошла неизвестная ошибка" });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const pct = <span className="text-sm font-semibold text-muted">%</span>;
    const rub = <span className="text-sm font-semibold text-muted">₽</span>;
    const [likes, comments, reposts] = watch(['lectureHall.statsData.likes', 'lectureHall.statsData.comments', 'lectureHall.statsData.reposts']);
    const statsTotal = Number(likes || 0) + Number(comments || 0) + Number(reposts || 0);
    const statsError = errors.lectureHall?.statsData?.likes?.message || errors.lectureHall?.statsData?.comments?.message || errors.lectureHall?.statsData?.reposts?.message;

    if (isFetching) {
        return <div className="text-ink text-center py-10">Загрузка данных канала...</div>;
    }

    return (
        <div>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <AdminPageTitle title={type === 'create' ? "Добавить канал" : "Редактировать канал"} className="mb-0" />

                    <div className="flex items-center gap-4">
                        {errors.root && (
                            <div className="bg-danger-soft text-danger px-4 py-2 rounded-xl text-sm font-medium">
                                {errors.root.message}
                            </div>
                        )}
                        <div className="flex items-center gap-2">
                            <AdminButton variant="secondary" className="min-w-[150px] rounded-full" type="button" disabled={isLoading} onClick={() => router.back()}>
                                Отмена
                            </AdminButton>
                            <AdminButton className="min-w-[150px] rounded-full" type="submit" loading={isLoading} disabled={isLoading}>
                                {type === 'create' ? "Создать" : "Сохранить"}
                            </AdminButton>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5">
                    <AdminFormCard title="Канал" description="Как канал выглядит в каталоге на сайте" icon={<Radio size={19} />}>
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
                            <Controller
                                control={control}
                                name="image"
                                rules={{ required: "Загрузите аватарку" }}
                                render={({ field }) => (
                                    <AvatarPicker
                                        value={field.value as File | string | null}
                                        onChange={field.onChange}
                                        error={errors.image?.message}
                                    />
                                )}
                            />

                            <div className="grid min-w-0 grid-cols-1 gap-4">
                                <AdminField label="Где канал" as="div">
                                    <Controller
                                        control={control}
                                        name="socialType"
                                        rules={{ required: "Выберите соцсеть" }}
                                        render={({ field }) => <SocialPicker value={field.value} onChange={field.onChange} />}
                                    />
                                </AdminField>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <AdminField label="Название">
                                        <Controller
                                            control={control}
                                            name="name"
                                            rules={{ required: "Введите название", maxLength: { value: 128, message: "Не более 128 символов" } }}
                                            render={({ field }) => <AdminInput {...field} placeholder="Например, Мой Питер" error={errors.name?.message} />}
                                        />
                                    </AdminField>
                                    <AdminField label="Тематика" as="div">
                                        <Controller
                                            control={control}
                                            name="categoryId"
                                            rules={{ required: "Выберите тематику" }}
                                            render={({ field }) => (
                                                <AdminSelect
                                                    placeholder="Выбрать тематику"
                                                    options={categoryOptions}
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    error={errors.categoryId?.message}
                                                    isLoading={categoryLoading}
                                                    isSearchable={true}
                                                />
                                            )}
                                        />
                                    </AdminField>
                                </div>

                                <AdminField label="Описание">
                                    <Controller
                                        control={control}
                                        name="description"
                                        rules={{ required: "Добавьте описание" }}
                                        render={({ field }) => <AdminTextarea {...field} placeholder="Коротко: о чём канал и кто его читает" className="min-h-[96px]" error={errors.description?.message} />}
                                    />
                                </AdminField>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <AdminField label="Подписчиков">
                                        <Controller
                                            control={control}
                                            name="subscribers"
                                            rules={{ required: "Укажите подписчиков" }}
                                            render={({ field }) => (
                                                <AdminInput {...field} inputMode="decimal" placeholder="0" icon={<Users size={16} className="text-muted" />} error={errors.subscribers?.message} onChange={(e) => handleNumberInput(e.target.value, field.onChange)} />
                                            )}
                                        />
                                    </AdminField>
                                    <AdminField label="Цена в каталоге" hint="Эта цена стоит на карточке канала">
                                        <Controller
                                            control={control}
                                            name="coast"
                                            rules={{ required: "Укажите цену" }}
                                            render={({ field }) => (
                                                <AdminInput {...field} inputMode="decimal" placeholder="0" icon={rub} error={errors.coast?.message} onChange={(e) => handleNumberInput(e.target.value, field.onChange)} />
                                            )}
                                        />
                                    </AdminField>
                                </div>
                            </div>
                        </div>
                    </AdminFormCard>

                    <OwnersSection channelId={id ? Number(id) : undefined} owners={owners} isLoading={ownersLoading} value={ownerIds} onChange={setPickedOwners} />

                    <AdminFormCard title="Аудитория" description="Блок «Аудитория» на странице канала" icon={<Users size={19} />}>
                        <div className="grid grid-cols-1 divide-y divide-line">
                            <AudienceStep n={1} title="Вовлечённость" hint="Сколько подписчиков реагируют и как именно">
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-[200px_minmax(0,1fr)]">
                                    <AdminField label="Активная аудитория" hint="Доля тех, кто реагирует">
                                        <Controller
                                            control={control}
                                            name="lectureHall.activePercentage"
                                            rules={{ required: "Укажите значение", validate: (val) => Number(val) <= 100 || "Максимум 100%" }}
                                            render={({ field }) => (
                                                <AdminInput placeholder="0" value={field.value} icon={pct} onChange={(e) => handleNumberInput(e.target.value, field.onChange)} error={errors.lectureHall?.activePercentage?.message} />
                                            )}
                                        />
                                    </AdminField>
                                    <AdminField label="Как реагируют" as="div" hint="Лайки, комментарии и репосты вместе дают 100%">
                                        <div className="grid grid-cols-3 gap-2">
                                            {REACTIONS.map(({ name, label, color }) => (
                                                <Controller
                                                    key={name}
                                                    control={control}
                                                    name={name}
                                                    rules={{ required: "Укажите значение", validate: validateStatsSum }}
                                                    render={({ field }) => (
                                                        <label className="flex h-[50px] items-center gap-2 rounded-2xl bg-surface-2 px-3.5 focus-within:ring-4 focus-within:ring-ink/8">
                                                            <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ backgroundColor: color }} />
                                                            <span className="truncate text-sm text-muted">{label}</span>
                                                            <input
                                                                inputMode="numeric"
                                                                placeholder="0"
                                                                value={field.value}
                                                                onChange={(e) => handleStatsChange(e.target.value, field.onChange)}
                                                                className="ml-auto w-10 bg-transparent text-right text-[15px] font-semibold text-ink outline-none placeholder:text-subtle"
                                                            />
                                                            <span className="text-sm font-semibold text-muted">%</span>
                                                        </label>
                                                    )}
                                                />
                                            ))}
                                        </div>
                                        <div className="mt-1 flex items-center gap-3">
                                            <div className="flex h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                                                {REACTIONS.map(({ name, color }, i) => (
                                                    <span key={name} className="h-full transition-all duration-300" style={{ width: `${Math.min(100, [Number(likes || 0), Number(comments || 0), Number(reposts || 0)][i])}%`, backgroundColor: color }} />
                                                ))}
                                            </div>
                                            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", statsTotal === 100 ? "bg-positive-soft text-positive" : statsError ? "bg-danger-soft text-danger" : "bg-surface-2 text-muted")}>
                                                {statsTotal}% из 100
                                            </span>
                                        </div>
                                    </AdminField>
                                </div>
                            </AudienceStep>

                            <AudienceStep n={2} title="Кто читает" hint="Интересы подписчиков и откуда они">
                                <div className="grid grid-cols-1 gap-5">
                                    <AdminField label="Интересы" as="div" hint="Напишите интерес и нажмите Enter">
                                        <Controller
                                            control={control}
                                            name="lectureHall.interestsItems"
                                            render={({ field }) => (
                                                <AdminTagsInput
                                                    placeholder="Например, путешествия"
                                                    value={field.value.map((item) => item.value).filter(Boolean)}
                                                    onChange={(tags) => field.onChange(tags.map((value) => ({ value })))}
                                                />
                                            )}
                                        />
                                    </AdminField>
                                    <AdminField label="География" as="div">
                                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                            {geoFields.map((field, index) => (
                                                <div key={field.id} className="grid grid-cols-[minmax(0,1fr)_100px_auto] items-start gap-2">
                                                    <Controller control={control} name={`lectureHall.geographyItems.${index}.name`} rules={{ required: "Укажите страну или город" }} render={({ field: inputField, fieldState }) => <AdminInput placeholder="Страна или город" value={inputField.value} onChange={inputField.onChange} error={fieldState.error?.message} />} />
                                                    <Controller control={control} name={`lectureHall.geographyItems.${index}.percent`} rules={{ required: "Укажите %", validate: (val) => Number(val) <= 100 || "Макс 100%" }} render={({ field: inputField, fieldState }) => <AdminInput placeholder="0" value={inputField.value} icon={pct} onChange={(e) => handleNumberInput(e.target.value, inputField.onChange)} error={fieldState.error?.message} />} />
                                                    <button type="button" aria-label="Убрать" disabled={geoFields.length === 1} onClick={() => removeGeo(index)} className="flex h-[50px] w-10 cursor-pointer items-center justify-center rounded-2xl text-muted transition hover:bg-danger-soft hover:text-danger disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted">
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <button type="button" onClick={() => appendGeo({ name: '', percent: '' })} className="mt-1 inline-flex h-9 w-fit cursor-pointer items-center gap-1.5 rounded-full bg-surface-2 px-3.5 text-[13px] font-semibold text-ink transition hover:bg-surface-3">
                                            <Plus size={15} />
                                            Добавить место
                                        </button>
                                    </AdminField>
                                </div>
                            </AudienceStep>

                            <AudienceStep n={3} title="Как читают" hint="Выберите готовый ответ или напишите свой">
                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    {READING.map(({ name, label, presets }) => (
                                        <AdminField key={name} label={label} as="div">
                                            <Controller
                                                control={control}
                                                name={name}
                                                rules={{ required: "Выберите или напишите ответ" }}
                                                render={({ field, fieldState }) => (
                                                    <>
                                                        <AdminInput {...field} placeholder="Свой вариант" error={fieldState.error?.message} />
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {presets.map((preset) => (
                                                                <button
                                                                    key={preset}
                                                                    type="button"
                                                                    onClick={() => field.onChange(preset)}
                                                                    className={cn(
                                                                        "h-8 cursor-pointer rounded-full px-3 text-[13px] font-medium transition",
                                                                        field.value === preset ? "bg-ink text-on-ink" : "bg-surface-2 text-ink hover:bg-surface-3"
                                                                    )}
                                                                >
                                                                    {preset}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </>
                                                )}
                                            />
                                        </AdminField>
                                    ))}
                                </div>
                            </AudienceStep>
                        </div>
                    </AdminFormCard>

                    <AdminFormCard title="Контент" description="Что публикует канал и сколько его смотрят" icon={<BarChart3 size={19} />}>
                        <div className="grid grid-cols-1 gap-6">
                            <AdminField label="Форматы контента" as="div" hint="Можно выбрать несколько">
                                <Controller
                                    control={control}
                                    name="content.formats"
                                    render={({ field }) => <AdminChoiceChips options={FORMAT_OPTIONS} value={field.value} onChange={field.onChange} />}
                                />
                            </AdminField>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <AdminField label="Средний охват поста">
                                    <Controller control={control} name="content.stats.overallCoverage" rules={{ required: "Поле не заполнено" }} render={({ field }) => <AdminInput {...field} placeholder="Например, 14280" error={errors.content?.stats?.overallCoverage?.message} />} />
                                </AdminField>
                                <AdminField label="Охват в месяц">
                                    <Controller control={control} name="content.stats.monthlyCoverage" rules={{ required: "Поле не заполнено" }} render={({ field }) => <AdminInput {...field} placeholder="Например, 17400" error={errors.content?.stats?.monthlyCoverage?.message} />} />
                                </AdminField>
                                <AdminField label="ER, вовлечённость">
                                    <Controller control={control} name="content.stats.er" rules={{ required: "Поле не заполнено" }} render={({ field }) => <AdminInput {...field} placeholder="0" icon={pct} error={errors.content?.stats?.er?.message} onChange={(e) => handleNumberInput(e.target.value, field.onChange)} />} />
                                </AdminField>
                            </div>
                        </div>
                    </AdminFormCard>

                    <AdminFormCard title="Цены на рекламу" description="Средние цены по форматам, видны на странице канала" icon={<Wallet size={19} />}>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {([
                                ['priceAdd.advertisement', 'Рекламный пост'],
                                ['priceAdd.integration', 'Интеграция'],
                                ['priceAdd.repost', 'Репост'],
                            ] as const).map(([name, label]) => (
                                <AdminField key={name} label={label}>
                                    <Controller control={control} name={name} rules={{ required: "Укажите цену" }} render={({ field, fieldState }) => <AdminInput {...field} placeholder="Например, 15000" icon={rub} error={fieldState.error?.message} />} />
                                </AdminField>
                            ))}
                        </div>
                    </AdminFormCard>
                </div>
            </form>
        </div>
    )
}

const REACTIONS = [
    { name: 'lectureHall.statsData.likes', label: 'Лайки', color: '#0074DB' },
    { name: 'lectureHall.statsData.comments', label: 'Комменты', color: '#22C55E' },
    { name: 'lectureHall.statsData.reposts', label: 'Репосты', color: '#F59E0B' },
] as const;

const READING = [
    { name: 'lectureHall.consumption', label: 'Формат потребления', presets: ['Утром по дороге', 'В течение дня', 'Вечером дома'] },
    { name: 'lectureHall.howRead', label: 'Как читают канал', presets: ['Внимательно', 'Читают до конца', 'Пролистывают'] },
    { name: 'lectureHall.reaction', label: 'Реакция на рекламу', presets: ['Положительная', 'Нейтральная', 'Переходят по ссылкам'] },
    { name: 'lectureHall.frequency', label: 'Частота потребления', presets: ['Каждый день', 'Часто', 'Несколько раз в неделю'] },
] as const;

/** RU: Шаг внутри блока: номер, заголовок, подсказка. */
const AudienceStep = ({ n, title, hint, children }: { n: number; title: string; hint: string; children: React.ReactNode }) => (
    <section className="grid grid-cols-1 gap-4 py-5 first:pt-0 last:pb-0 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <div className="flex items-start gap-3">
            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-on-ink">{n}</span>
            <div>
                <p className="text-[15px] font-semibold text-ink">{title}</p>
                <p className="mt-0.5 text-xs text-muted">{hint}</p>
            </div>
        </div>
        <div className="min-w-0">{children}</div>
    </section>
);
