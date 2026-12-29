'use client'

import { AdminSegmentedControl, AdminButton, AdminPageTitle, AdminFormCard, AdminField, AdminInput, AdminTextarea, AdminChoiceChips, AdminColorPicker } from "@/shared/admin"
import Image from "next/image"
import { Building2, LayoutGrid, Plus, Sparkles, Target, Wallet } from "lucide-react"
import { cn } from "@/shared/utils"
import { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { isAxiosError } from "axios"

// UI

// Utils & Configs
import { STATUS_OPTIONS } from "@/page/admin-personal-selection/config/status-options"
import { CONTENT_OPTIONS } from "../config/content_options"

// Components & Hooks
import { AddChannelPage } from "./add-channel-page"
import { useGetChannelForSelection } from "../api/use-get-channels-for-selection"
import { ChannelRow, rubles } from "./channel-row"
import { Gender } from "../types/gender"
import { SelectionFormData } from "../types/selection-form-data"

// API
import { createPersonalSelection, updatePersonalSelection } from "../api/send-selection"
import { getSelection } from "../api/get-selection"
import { useQueryClient } from "@tanstack/react-query"

const GENDER_OPTIONS = [
    { value: Gender.MAN, label: 'Мужчины', hint: 'В основном мужская' },
    { value: Gender.WOMAN, label: 'Женщины', hint: 'В основном женская' },
    { value: Gender.MIXED, label: 'Смешанная', hint: 'Примерно поровну' }
];

export const SelectionForm = ({
    type = 'create',
    id
}: {
    type?: 'create' | 'edit',
    id?: string
}) => {
    const router = useRouter();
    const queryClinet = useQueryClient();

    // Загрузка каналов
    const { data: channels, isLoading: channelsLoading } = useGetChannelForSelection();

    // Состояние загрузки данных подборки
    const [isFetching, setIsFetching] = useState(type === 'edit');

    const { 
        control, 
        handleSubmit, 
        setValue,
        getValues, 
        watch, 
        reset, 
        setError, 
        clearErrors,
        formState: { errors, isSubmitting } 
    } = useForm<SelectionFormData>({
        defaultValues: {
            for: { name: "", color: "" },
            goal: "",
            consumer: { gender: Gender.MAN, title: "", description: "" },
            formats: [],
            total: "",
            channelIds: [],
            status: "draft"
        }
    });

    const [addChannelPage, setAddChannelPage] = useState<boolean>(false);
    
    // ✅ По умолчанию всегда 'auto'
    const [selectedCalculate, setSelectedCalculate] = useState<'auto' | 'manual'>('auto');
    const [manualTotal, setManualTotal] = useState('');

    const selectedChannelIds = watch("channelIds");

    // --- 1. ЗАГРУЗКА ДАННЫХ ПРИ РЕДАКТИРОВАНИИ ---
    useEffect(() => {
        const fetchSelectionData = async () => {
            if (type === 'edit' && id) {
                try {
                    setIsFetching(true);
                    const data = await getSelection(id);

                    // Определяем массив форматов.
                    const loose = data as unknown as { formats?: string[]; format?: string[] };
                    const rawFormats = loose.formats || loose.format || [];
                    
                    // Защита от пробелов (например "Текст " !== "Текст")
                    const cleanFormats = Array.isArray(rawFormats) 
                        ? rawFormats.map((f: string) => f.trim()) 
                        : [];

                    reset({
                        for: data.for,
                        goal: data.goal,
                        consumer: data.consumer,
                        formats: cleanFormats, // <--- ИСПРАВЛЕНО ТУТ
                        total: data.total,
                        channelIds: data.channelIds,
                        status: data.status
                    });
                    setManualTotal(data.total);
                    
                } catch (error) {
                    console.error("Ошибка загрузки подборки:", error);
                    // router.push('/admin/personal-selection'); // Лучше временно закомментировать редирект для отладки
                } finally {
                    setIsFetching(false);
                }
            }
        };

        fetchSelectionData();
    }, [type, id, reset, router]);


    // --- 2. ЛОГИКА ПОДСЧЕТА ---
    const autoTotal = useMemo(() => {
        if (!channels) return 0;
        const currentIds = selectedChannelIds || [];
        
        return channels
            .filter(c => currentIds.includes(c.id))
            .reduce((sum, current) => sum + current.price, 0);
    }, [channels, selectedChannelIds]);

    useEffect(() => {
        if (!isFetching) {
            const displayTotal = selectedCalculate === 'auto' 
                ? rubles(autoTotal) 
                : manualTotal;
            
            setValue("total", displayTotal);
        }
    }, [autoTotal, selectedCalculate, manualTotal, setValue, isFetching]);

    const onSubmit: SubmitHandler<SelectionFormData> = async (data) => {
        try {
            clearErrors("root");

            if (type === 'create') {
                await createPersonalSelection(data);
            } else {
                if (!id) throw new Error("ID не найден");
                await updatePersonalSelection(id, data);
            }

            queryClinet.invalidateQueries({ queryKey: ['Admin Personal Selection Table'] })

            router.push('/admin/personal-selection');
            
        } catch (error) {
            console.error("Ошибка при сохранении:", error);

            if (isAxiosError(error) && error.response) {
                const messages = error.response.data.message;
                const errorMessage = Array.isArray(messages) 
                    ? messages.join(', ') 
                    : messages || "Ошибка сервера";

                setError("root", {
                    type: "server",
                    message: errorMessage
                });
            } else {
                setError("root", {
                    type: "server",
                    message: "Произошла неизвестная ошибка"
                });
            }
        }
    };

    if (isFetching) {
        return <div className="text-center py-20 text-muted animate-pulse">Загрузка данных...</div>;
    }

    if (addChannelPage) {
        return (
            <AddChannelPage
                onBack={() => setAddChannelPage(false)}
                channels={channels || []}
                channelLoading={channelsLoading}
                selectedChannels={selectedChannelIds || []}
                onAdd={(id) => setValue("channelIds", [...(getValues("channelIds") || []), id])}
                onRemove={(id) => setValue("channelIds", (getValues("channelIds") || []).filter(item => item !== id))}
            />
        )
    }

    const pickedChannels = (channels || []).filter((c) => selectedChannelIds?.includes(c.id));

    return (
        <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <AdminPageTitle title={type === 'create' ? "Создать подборку" : "Редактировать подборку"} className="mb-0" />

                <div className="flex items-center gap-4">
                    {errors.root && (
                        <div className="bg-danger-soft text-danger px-4 py-2 rounded-xl text-sm font-medium animate-in fade-in">
                            {errors.root.message}
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <AdminButton
                            variant="secondary"
                            className="min-w-[150px] rounded-full"
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => router.push('/admin/personal-selection')}
                        >
                            Отмена
                        </AdminButton>
                        <AdminButton
                            className="min-w-[150px] rounded-full"
                            type="submit"
                            onClick={handleSubmit(onSubmit)}
                            loading={isSubmitting}
                        >
                            {type === 'create' ? "Создать" : "Сохранить"}
                        </AdminButton>
                    </div>
                </div>
            </div>

            <form className="grid grid-cols-1 gap-5" onSubmit={(e) => e.preventDefault()}>
                <AdminFormCard title="Для кого подборка" description="Клиент увидит подборку по личной ссылке" icon={<Building2 size={19} />}>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                        <AdminField label="Компания клиента">
                            <Controller
                                control={control}
                                name="for.name"
                                rules={{ required: "Введите название компании" }}
                                render={({ field }) => <AdminInput placeholder="Например, ООО «Ромашка»" {...field} error={errors.for?.name?.message} />}
                            />
                        </AdminField>

                        <AdminField label="Цвет метки" as="div" hint="Им подсвечивается подборка в списке">
                            <Controller
                                control={control}
                                name="for.color"
                                rules={{ required: "Выберите цвет" }}
                                render={({ field }) => (
                                    <AdminColorPicker value={field.value} onChange={field.onChange} error={errors.for?.color?.message} placeholder="#FFFFFF" />
                                )}
                            />
                        </AdminField>

                        <AdminField label="Статус" as="div" className="lg:col-span-2">
                            <Controller
                                control={control}
                                name="status"
                                rules={{ required: "Выберите статус" }}
                                render={({ field }) => (
                                    <AdminSegmentedControl
                                        aria-label="Статус подборки"
                                        tone="muted"
                                        value={field.value}
                                        options={[...STATUS_OPTIONS]
                                            .sort((a, b) => STATUS_ORDER.indexOf(String(a.value)) - STATUS_ORDER.indexOf(String(b.value)))
                                            .map((o) => ({ value: String(o.value), label: o.label }))}
                                        onChange={field.onChange}
                                    />
                                )}
                            />
                        </AdminField>
                    </div>
                </AdminFormCard>

                <AdminFormCard title="Цель и аудитория" description="Блок «Анализ вашей ниши» в подборке" icon={<Target size={19} />}>
                    <div className="grid grid-cols-1 gap-5">
                        <AdminField label="Цель рекламной кампании">
                            <Controller
                                control={control}
                                name="goal"
                                rules={{ required: "Укажите цель" }}
                                render={({ field }) => <AdminTextarea placeholder="Например, привлечь заявки на новый ЖК в Москве" className="min-h-[96px]" {...field} error={errors.goal?.message} />}
                            />
                        </AdminField>

                        <AdminField label="Кто целевая аудитория" as="div">
                            <Controller
                                control={control}
                                name="consumer.gender"
                                render={({ field }) => (
                                    <div role="radiogroup" aria-label="Пол аудитории" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                        {GENDER_OPTIONS.map((option) => {
                                            const on = field.value === option.value;
                                            return (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={on}
                                                    onClick={() => field.onChange(option.value)}
                                                    className={cn(
                                                        "flex h-[72px] cursor-pointer items-center gap-3 rounded-2xl border-2 px-3 text-left transition duration-200 active:scale-98",
                                                        on ? "border-ink bg-card" : "border-transparent bg-surface-2 hover:bg-surface-3"
                                                    )}
                                                >
                                                    <span className="h-12 w-12 flex-none overflow-hidden rounded-full bg-card">
                                                        <Image src={`/peronal-selection/${option.value}.png`} alt="" width={48} height={64} className="h-16 w-12 object-cover object-top" />
                                                    </span>
                                                    <span>
                                                        <span className="block text-[15px] font-semibold text-ink">{option.label}</span>
                                                        <span className="block text-xs text-muted">{option.hint}</span>
                                                    </span>
                                                </button>
                                            )
                                        })}
                                    </div>
                                )}
                            />
                        </AdminField>

                        <AdminField label="Портрет аудитории" hint="Заголовок и описание видит клиент">
                            <Controller
                                control={control}
                                name="consumer.title"
                                rules={{ required: "Введите название сегмента" }}
                                render={({ field }) => <AdminInput placeholder="Например, мужчины 25–45 лет с доходом выше среднего" {...field} error={errors.consumer?.title?.message} />}
                            />
                        </AdminField>
                        <Controller
                            control={control}
                            name="consumer.description"
                            rules={{ required: "Введите описание" }}
                            render={({ field }) => <AdminTextarea placeholder="Чем живут, что покупают, где читают" className="min-h-[96px]" {...field} error={errors.consumer?.description?.message} />}
                        />
                    </div>
                </AdminFormCard>

                <AdminFormCard title="Контент" description="Какие форматы рекомендуем клиенту" icon={<Sparkles size={19} />}>
                    <Controller
                        control={control}
                        name="formats"
                        rules={{ validate: (value) => (value && value.length > 0) || "Выберите хотя бы один формат" }}
                        render={({ field: { value, onChange } }) => (
                            <AdminChoiceChips options={CONTENT_OPTIONS} value={value || []} onChange={onChange} error={errors.formats?.message} />
                        )}
                    />
                </AdminFormCard>

                <AdminCardWithAction
                    title="Каналы"
                    description={pickedChannels.length ? `${pickedChannels.length} в подборке на ${rubles(autoTotal)}` : "Добавьте каналы из каталога"}
                    action={pickedChannels.length > 0 && (
                        <AdminButton type="button" className="rounded-full" onClick={() => setAddChannelPage(true)}>
                            <Plus size={16} /> Добавить каналы
                        </AdminButton>
                    )}
                >
                    {pickedChannels.length === 0 ? (
                        <button
                            type="button"
                            onClick={() => setAddChannelPage(true)}
                            className="flex h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong text-muted transition hover:border-ink hover:text-ink"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-on-ink"><Plus size={20} /></span>
                            <span className="text-[15px] font-semibold">Добавить каналы</span>
                        </button>
                    ) : (
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                            {pickedChannels.map((c) => (
                                <ChannelRow
                                    key={c.id}
                                    channel={c}
                                    mode="remove"
                                    onClick={(id) => setValue("channelIds", selectedChannelIds.filter(item => item !== id))}
                                />
                            ))}
                        </div>
                    )}
                </AdminCardWithAction>

                <AdminFormCard title="Итоговая стоимость" description="Сумма, которую увидит клиент" icon={<Wallet size={19} />}>
                    <AdminSegmentedControl
                        aria-label="Как считать стоимость"
                        tone="muted"
                        className="mb-4"
                        value={selectedCalculate}
                        options={[
                            { value: 'auto', label: 'Сумма цен каналов' },
                            { value: 'manual', label: 'Ввести вручную' }
                        ]}
                        onChange={(value) => {
                            setSelectedCalculate(value);
                            if (value === 'manual' && !manualTotal) {
                                setManualTotal(rubles(autoTotal));
                            }
                        }}
                    />

                    <Controller
                        control={control}
                        name="total"
                        rules={{ required: "Укажите стоимость" }}
                        render={({ field }) => (
                            <AdminInput
                                placeholder="Введите сумму"
                                {...field}
                                onChange={(e) => {
                                    setManualTotal(e.target.value);
                                    field.onChange(e.target.value);
                                }}
                                disabled={selectedCalculate === 'auto'}
                                className="disabled:opacity-100 disabled:text-ink"
                                error={errors.total?.message}
                            />
                        )}
                    />
                </AdminFormCard>
            </form>
        </div>
    )
}

const STATUS_ORDER = ['draft', 'send', 'agreed', 'archive'];

/** RU: Карточка формы с кнопкой справа от заголовка. */
const AdminCardWithAction = ({
    title,
    description,
    action,
    children,
}: {
    title: string;
    description: string;
    action?: React.ReactNode;
    children: React.ReactNode;
}) => (
    <div className="rounded-card bg-card p-6 text-ink shadow-card">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-2xl bg-surface-2 text-ink">
                    <LayoutGrid size={19} />
                </span>
                <div>
                    <p className="text-[18px] leading-[1.2] font-semibold tracking-[-0.02em]">{title}</p>
                    <p className="mt-1 text-[13px] text-muted">{description}</p>
                </div>
            </div>
            {action}
        </div>
        {children}
    </div>
);
