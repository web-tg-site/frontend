"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
    ClientPicker,
    CONTRACTS,
    crmApi,
    PAY_METHODS,
    payMethodsFor,
    format,
    useCrmAction,
    useManagers,
    type DealContract,
    type DealPayload,
    type PayMethod,
} from "@/entities/crm";
import { useAdminChannels } from "@/page/admin-channels/api/use-admin-channels";
import {
    AdminButton,
    AdminCheckbox,
    AdminField,
    AdminFormError,
    AdminIconButton,
    AdminInput,
    AdminPageHeader,
    AdminSectionCard,
    AdminSegmentedControl,
    AdminSelect,
    AdminTextarea,
} from "@/shared/admin";
import { getErrorMessage, parseRubles, toRublesInput } from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";

/** Канал, которого нет в каталоге сайта. */
const OTHER_CHANNEL = "other";

export interface PlacementDraft {
    key: string;
    id?: number;
    channelId: number | null;
    channelName: string;
    format: string;
    publishAt: string;
    clientPrice: string;
    cost: string;
    ownChannel: boolean;
    erid: string;
    /** Наш процент; при вводе выплата админу считается сама */
    commissionPercent: string;
    terms: string;
    payMethod: PayMethod;
    sellerId: number | null;
    /** Выплату каналу уже отметили: сначала её нужно снять. */
    paid?: boolean;
}

export interface DealDraft {
    title: string;
    clientId: number | null;
    client: string;
    contract: DealContract;
    levyApplies: boolean;
    /** Пусто — сумма считается по размещениям. */
    amount: string;
    note: string;
    managerId: number | null;
    placements: PlacementDraft[];
}

export const emptyPlacement = (): PlacementDraft => ({
    key: crypto.randomUUID(),
    channelId: null,
    channelName: "",
    format: "",
    publishAt: "",
    clientPrice: "",
    cost: "",
    ownChannel: false,
    erid: "",
    commissionPercent: "",
    terms: "",
    payMethod: "ip",
    sellerId: null,
});

const parsePercent = (value: string) => {
    const number = Number(value.replace(",", ".").trim());
    return value.trim() &&
        Number.isFinite(number) &&
        number >= 0 &&
        number <= 100
        ? number
        : null;
};

/** Выплата админу от цены и нашего процента, в рублях для поля ввода */
const costInput = (price: string, percent: string) => {
    const kopecks = parseRubles(price || "0");
    const share = parsePercent(percent);
    return kopecks === null || share === null
        ? null
        : toRublesInput(Math.round((kopecks * (100 - share)) / 100));
};

const PlacementFields = ({
    placement,
    error,
    methods,
    onChange,
    onRemove,
}: {
    placement: PlacementDraft;
    error: boolean;
    methods: PayMethod[];
    onChange: (patch: Partial<PlacementDraft>) => void;
    onRemove: () => void;
}) => {
    const { data: channels = [], isLoading } = useAdminChannels();
    const [custom, setCustom] = useState(
        placement.channelId === null && placement.channelName !== "",
    );
    const badPrice = (value: string) => {
        const amount = parseRubles(value || "0");
        return error && (amount === null || amount < 0)
            ? "Сумма числом"
            : undefined;
    };

    const pickChannel = (value: string | number | null) => {
        if (value === OTHER_CHANNEL || value === null) {
            setCustom(value === OTHER_CHANNEL);
            onChange({ channelId: null, channelName: "" });
            return;
        }
        const channel = channels.find((item) => Number(item.id) === value);
        setCustom(false);
        onChange({
            channelId: Number(value),
            channelName: channel?.name ?? "",
            // Цена из каталога — подсказка, уже введённую не трогаем
            ...(!placement.clientPrice &&
                channel && { clientPrice: String(channel.price) }),
        });
    };

    return (
        <li className="grid gap-3 border-b border-line-soft py-5 first:pt-0 last:border-0 last:pb-0">
            <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_90px_minmax(0,1fr)_auto]">
                <AdminField label="Канал" as="div">
                    <AdminSelect
                        value={custom ? OTHER_CHANNEL : placement.channelId}
                        placeholder={
                            placement.channelId && !isLoading
                                ? placement.channelName
                                : "Выберите канал"
                        }
                        isSearchable
                        isLoading={isLoading}
                        options={[
                            {
                                value: OTHER_CHANNEL,
                                label: "Нет в каталоге, впишу сам",
                            },
                            ...channels.map((channel) => ({
                                value: Number(channel.id),
                                label: channel.name,
                            })),
                        ]}
                        onChange={pickChannel}
                        error={
                            error && !custom && !placement.channelName
                                ? "Выберите канал"
                                : undefined
                        }
                    />
                    {custom && (
                        <AdminInput
                            placeholder="Название канала"
                            maxLength={200}
                            value={placement.channelName}
                            onChange={(event) =>
                                onChange({ channelName: event.target.value })
                            }
                            error={
                                error && !placement.channelName.trim()
                                    ? "Впишите название"
                                    : undefined
                            }
                        />
                    )}
                </AdminField>
                <AdminField label="Цена для клиента, ₽">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="0"
                        value={placement.clientPrice}
                        onChange={(event) => {
                            const cost = costInput(
                                event.target.value,
                                placement.commissionPercent,
                            );
                            onChange({
                                clientPrice: event.target.value,
                                ...(cost !== null && { cost }),
                            });
                        }}
                        error={badPrice(placement.clientPrice)}
                    />
                </AdminField>
                <AdminField label="Наш %">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="10"
                        value={
                            placement.ownChannel
                                ? ""
                                : placement.commissionPercent
                        }
                        disabled={placement.ownChannel}
                        onChange={(event) => {
                            const cost = costInput(
                                placement.clientPrice,
                                event.target.value,
                            );
                            onChange({
                                commissionPercent: event.target.value,
                                ...(cost !== null && { cost }),
                            });
                        }}
                        error={
                            error &&
                            placement.commissionPercent.trim() &&
                            parsePercent(placement.commissionPercent) === null
                                ? "От 0 до 100"
                                : undefined
                        }
                    />
                </AdminField>
                <AdminField label="Платим админу, ₽">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="0"
                        value={placement.ownChannel ? "0" : placement.cost}
                        disabled={placement.ownChannel}
                        onChange={(event) =>
                            onChange({ cost: event.target.value })
                        }
                        error={badPrice(placement.cost)}
                    />
                </AdminField>
                <div className="flex items-start md:pt-8">
                    <AdminIconButton
                        label={
                            placement.paid
                                ? "Каналу уже выплачено: сначала снимите отметку о выплате"
                                : "Убрать размещение"
                        }
                        tone="danger"
                        disabled={placement.paid}
                        onClick={onRemove}
                    >
                        <Trash2 size={15} />
                    </AdminIconButton>
                </div>
            </div>
            <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <AdminField label="Формат">
                    <AdminInput
                        placeholder="Пост 1/24"
                        maxLength={100}
                        value={placement.format}
                        onChange={(event) =>
                            onChange({ format: event.target.value })
                        }
                    />
                </AdminField>
                <AdminField label="Дата выхода">
                    <AdminInput
                        type="date"
                        value={placement.publishAt}
                        onChange={(event) =>
                            onChange({ publishAt: event.target.value })
                        }
                    />
                </AdminField>
                <AdminField label="Токен рекламы (erid)">
                    <AdminInput
                        maxLength={100}
                        value={placement.erid}
                        onChange={(event) =>
                            onChange({ erid: event.target.value })
                        }
                    />
                </AdminField>
                <AdminCheckbox
                    className="min-h-[52px]"
                    label="Наш канал"
                    checked={placement.ownChannel}
                    disabled={placement.paid}
                    onChange={(ownChannel) => onChange({ ownChannel })}
                />
            </div>
            <div className="grid items-end gap-3 md:grid-cols-[auto_minmax(0,1fr)]">
                {methods.length > 1 && (
                    <AdminField label="Куда платит клиент" as="div">
                        <AdminSegmentedControl<PayMethod>
                            size="sm"
                            tone="muted"
                            aria-label="Куда платит клиент"
                            value={placement.payMethod}
                            onChange={(payMethod) => onChange({ payMethod })}
                            options={methods.map((value) => ({
                                value,
                                label: PAY_METHODS[value],
                            }))}
                        />
                    </AdminField>
                )}
                <AdminField label="Условия">
                    <AdminInput
                        placeholder="Например: закреп на сутки, удаление через 7 дней"
                        maxLength={1000}
                        value={placement.terms}
                        onChange={(event) =>
                            onChange({ terms: event.target.value })
                        }
                    />
                </AdminField>
            </div>
        </li>
    );
};

export const DealForm = ({
    id,
    initial,
    leadId,
    selectionId,
}: {
    id?: number;
    initial: DealDraft;
    leadId?: number;
    selectionId?: string;
}) => {
    const router = useRouter();
    const { data: profile } = useAdminProfile();
    const seesAllDeals = profile?.access.includes("all_deals") ?? false;
    const methods = payMethodsFor(profile?.access, profile?.type === "founder");
    const managers = useManagers(seesAllDeals);
    const [draft, setDraft] = useState(initial);
    const [showErrors, setShowErrors] = useState(false);

    const save = useCrmAction(crmApi.saveDeal, {
        success: id ? "РК сохранена" : "РК создана",
        silentError: true,
        onDone: (deal) => router.push(`/admin/deals/${deal.id}`),
    });

    const patch = (value: Partial<DealDraft>) =>
        setDraft((current) => ({ ...current, ...value }));
    const patchPlacement = (key: string, value: Partial<PlacementDraft>) =>
        setDraft((current) => ({
            ...current,
            placements: current.placements.map((item) =>
                item.key === key ? { ...item, ...value } : item,
            ),
        }));

    const priceOf = (value: string) => parseRubles(value || "0");
    const placementsTotal = draft.placements.reduce(
        (total, item) => total + (priceOf(item.clientPrice) ?? 0),
        0,
    );
    const cost = draft.placements.reduce(
        (total, item) =>
            total + (item.ownChannel ? 0 : (priceOf(item.cost) ?? 0)),
        0,
    );
    const customAmount = draft.amount.trim() ? parseRubles(draft.amount) : null;
    const total = customAmount ?? placementsTotal;

    const amountError =
        draft.amount.trim() && (customAmount === null || customAmount < 0)
            ? "Сумма числом, например 150 000"
            : undefined;
    const isValid =
        Boolean(draft.clientId || draft.client.trim()) &&
        !amountError &&
        draft.placements.every(
            (item) =>
                item.channelName.trim() &&
                (priceOf(item.clientPrice) ?? -1) >= 0 &&
                (item.ownChannel || (priceOf(item.cost) ?? -1) >= 0) &&
                (!item.commissionPercent.trim() ||
                    parsePercent(item.commissionPercent) !== null),
        );

    const submit = () => {
        setShowErrors(true);
        if (!isValid) return;

        const payload: DealPayload & { id?: number } = {
            id,
            title: draft.title.trim(),
            ...(draft.clientId
                ? { clientId: draft.clientId }
                : { client: draft.client.trim() }),
            contract: draft.contract,
            levyApplies: draft.levyApplies,
            amount: customAmount,
            note: draft.note,
            ...(seesAllDeals && { managerId: draft.managerId }),
            ...(!id && { leadId, selectionId }),
            placements: draft.placements.map((item) => ({
                id: item.id,
                channelId: item.channelId,
                channelName: item.channelName.trim(),
                format: item.format,
                publishAt: item.publishAt || null,
                clientPrice: priceOf(item.clientPrice) ?? 0,
                cost: item.ownChannel ? 0 : (priceOf(item.cost) ?? 0),
                ownChannel: item.ownChannel,
                erid: item.erid,
                commissionPercent: item.ownChannel
                    ? null
                    : parsePercent(item.commissionPercent),
                terms: item.terms,
                payMethod: item.payMethod,
                ...(item.sellerId !== null && { sellerId: item.sellerId }),
            })),
        };
        save.mutate(payload);
    };

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                title={id ? `РК №${id}` : "Новая РК"}
                className="mb-1"
                actions={
                    <>
                        <AdminButton
                            variant="secondary"
                            onClick={() => router.back()}
                        >
                            Отмена
                        </AdminButton>
                        <AdminButton onClick={submit} loading={save.isPending}>
                            {id ? "Сохранить" : "Создать"}
                        </AdminButton>
                    </>
                }
            />

            {(save.error || (showErrors && !isValid)) && (
                <AdminFormError
                    error={
                        save.error
                            ? (getErrorMessage(save.error) ?? "")
                            : "Проверьте отмеченные поля"
                    }
                />
            )}

            <AdminSectionCard title="Условия">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField label="Клиент" as="div">
                        <ClientPicker
                            value={{
                                clientId: draft.clientId,
                                name: draft.client,
                            }}
                            onChange={({ clientId, name }) =>
                                patch({ clientId, client: name })
                            }
                            error={
                                showErrors &&
                                !draft.clientId &&
                                !draft.client.trim()
                                    ? "Укажите клиента"
                                    : undefined
                            }
                        />
                    </AdminField>
                    <AdminField
                        label="Название РК"
                        hint="Например: «Новогодняя, Telegram». Пусто — покажем имя клиента"
                    >
                        <AdminInput
                            maxLength={200}
                            value={draft.title}
                            onChange={(event) =>
                                patch({ title: event.target.value })
                            }
                        />
                    </AdminField>
                    {seesAllDeals && (
                        <AdminField label="Менеджер" as="div">
                            <AdminSelect
                                placeholder="Не назначен"
                                value={draft.managerId}
                                isLoading={managers.isLoading}
                                options={(managers.data ?? []).map((item) => ({
                                    value: item.id,
                                    label: item.name,
                                }))}
                                onChange={(value) =>
                                    patch({
                                        managerId:
                                            value === null
                                                ? null
                                                : Number(value),
                                    })
                                }
                            />
                        </AdminField>
                    )}
                    <AdminField
                        label="Тип договора"
                        as="div"
                        hint={
                            draft.contract === "service"
                                ? "Налог и сбор считаются со всей оплаты клиента"
                                : "Налог и сбор считаются только с нашего вознаграждения"
                        }
                    >
                        <AdminSegmentedControl<DealContract>
                            aria-label="Тип договора"
                            tone="muted"
                            value={draft.contract}
                            onChange={(contract) => patch({ contract })}
                            options={[
                                { value: "service", label: CONTRACTS.service },
                                { value: "agency", label: CONTRACTS.agency },
                            ]}
                        />
                    </AdminField>
                    <AdminField
                        label="Сумма РК, ₽"
                        hint="Заполните, только если сумма отличается от размещений, например из-за скидки"
                    >
                        <AdminInput
                            inputMode="decimal"
                            placeholder={format.rub(placementsTotal)}
                            value={draft.amount}
                            onChange={(event) =>
                                patch({ amount: event.target.value })
                            }
                            error={amountError}
                        />
                    </AdminField>
                    <AdminCheckbox
                        label="С РК платим рекламный сбор"
                        checked={draft.levyApplies}
                        onChange={(levyApplies) => patch({ levyApplies })}
                    />
                    <AdminField label="Заметка" className="md:col-span-2">
                        <AdminTextarea
                            rows={3}
                            maxLength={2000}
                            value={draft.note}
                            onChange={(event) =>
                                patch({ note: event.target.value })
                            }
                        />
                    </AdminField>
                </div>
            </AdminSectionCard>

            <AdminSectionCard
                title="Размещения"
                description="Каждый канал отдельной строкой: сколько платит клиент, наш процент и сколько отдаём админу"
                actions={
                    <AdminButton
                        variant="secondary"
                        onClick={() =>
                            patch({
                                placements: [
                                    ...draft.placements,
                                    emptyPlacement(),
                                ],
                            })
                        }
                    >
                        <Plus size={16} /> Канал
                    </AdminButton>
                }
            >
                {draft.placements.length === 0 && (
                    <p className="text-[13px] text-muted">
                        Каналы можно добавить сейчас или позже.
                    </p>
                )}
                <ul>
                    {draft.placements.map((item) => (
                        <PlacementFields
                            key={item.key}
                            placement={item}
                            error={showErrors}
                            methods={methods}
                            onChange={(value) =>
                                patchPlacement(item.key, value)
                            }
                            onRemove={() =>
                                patch({
                                    placements: draft.placements.filter(
                                        (other) => other.key !== item.key,
                                    ),
                                })
                            }
                        />
                    ))}
                </ul>
            </AdminSectionCard>

            <div className="flex flex-wrap items-center justify-end gap-x-8 gap-y-2 rounded-card bg-card px-6 py-5 text-[15px] shadow-card">
                <span className="text-muted">
                    Клиент платит{" "}
                    <b className="font-semibold text-ink">
                        {format.rub(total)}
                    </b>
                </span>
                <span className="text-muted">
                    Каналам{" "}
                    <b className="font-semibold text-ink">{format.rub(cost)}</b>
                </span>
                <span className="text-muted">
                    Маржа{" "}
                    <b
                        className={
                            total - cost < 0
                                ? "font-semibold text-danger"
                                : "font-semibold text-ink"
                        }
                    >
                        {format.rub(total - cost)}
                    </b>
                </span>
            </div>
        </div>
    );
};
