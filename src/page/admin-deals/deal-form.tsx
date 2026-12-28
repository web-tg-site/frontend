"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
    Bitcoin,
    Building2,
    CreditCard,
    Plus,
    Trash2,
    UserPlus,
} from "lucide-react";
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
import { ClientDialog } from "@/page/admin-clients/client-dialog";
import { cn } from "@/shared/utils";

/** Наш процент по умолчанию, как в примере Миши: 300 000 → админу 270 000 */
export const DEFAULT_PERCENT = "10";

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
    commissionPercent: DEFAULT_PERCENT,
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
export const costInput = (price: string, percent: string) => {
    const kopecks = parseRubles(price || "0");
    const share = parsePercent(percent);
    return kopecks === null || share === null
        ? null
        : toRublesInput(Math.round((kopecks * (100 - share)) / 100));
};

const METHOD_TILES: Record<
    PayMethod,
    { icon: typeof Building2; hint: string }
> = {
    ip: { icon: Building2, hint: "На расчётный счёт ИП" },
    card: { icon: CreditCard, hint: "Переводом на карту" },
    usdt: { icon: Bitcoin, hint: "Криптовалютой" },
};

/** Куда платит клиент: крупные плитки, чтобы выбор было видно сразу */
const PayMethodTiles = ({
    value,
    methods,
    onChange,
}: {
    value: PayMethod;
    methods: PayMethod[];
    onChange: (value: PayMethod) => void;
}) => (
    <div
        role="radiogroup"
        aria-label="Куда платит клиент"
        className="grid gap-2 sm:grid-cols-3"
    >
        {methods.map((method) => {
            const { icon: Icon, hint } = METHOD_TILES[method];
            const active = value === method;
            return (
                <button
                    key={method}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChange(method)}
                    className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-[16px] border-2 px-4 py-3 text-left transition duration-200 active:scale-[0.98]",
                        active
                            ? "border-accent bg-accent-soft"
                            : "border-transparent bg-surface-2 hover:border-line",
                    )}
                >
                    <span
                        className={cn(
                            "grid h-9 w-9 shrink-0 place-items-center rounded-full transition duration-200",
                            active
                                ? "bg-accent text-white"
                                : "bg-surface-2 text-muted",
                        )}
                    >
                        <Icon size={17} />
                    </span>
                    <span className="min-w-0">
                        <b
                            className={cn(
                                "block text-[15px] font-semibold",
                                active ? "text-accent" : "text-ink",
                            )}
                        >
                            {PAY_METHODS[method]}
                        </b>
                        <small className="block truncate text-xs text-muted">
                            {hint}
                        </small>
                    </span>
                </button>
            );
        })}
    </div>
);

const PlacementFields = ({
    index,
    placement,
    error,
    methods,
    onChange,
    onRemove,
}: {
    index: number;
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
    const price = parseRubles(placement.clientPrice || "0") ?? 0;
    const cost = placement.ownChannel
        ? 0
        : (parseRubles(placement.cost || "0") ?? 0);

    const pickChannel = (value: string | number | null) => {
        if (value === OTHER_CHANNEL || value === null) {
            setCustom(value === OTHER_CHANNEL);
            onChange({ channelId: null, channelName: "" });
            return;
        }
        const channel = channels.find((item) => Number(item.id) === value);
        setCustom(false);
        // Цена из каталога — подсказка, уже введённую не трогаем
        const clientPrice =
            placement.clientPrice || (channel ? String(channel.price) : "");
        const nextCost = costInput(clientPrice, placement.commissionPercent);
        onChange({
            channelId: Number(value),
            channelName: channel?.name ?? "",
            clientPrice,
            ...(nextCost !== null && { cost: nextCost }),
        });
    };

    return (
        <li className="rounded-[20px] border border-line bg-card p-5">
            <div className="mb-4 flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-semibold text-on-ink">
                    {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                    <b className="block truncate text-[16px] font-semibold text-ink">
                        {placement.channelName.trim() ||
                            `Размещение ${index + 1}`}
                    </b>
                    <small className="text-xs text-muted tabular-nums">
                        Клиент платит {format.rub(price)} · админу{" "}
                        {format.rub(cost)} · нам {format.rub(price - cost)}
                    </small>
                </div>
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

            <div className="grid gap-4">
                <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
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
                                    onChange({
                                        channelName: event.target.value,
                                    })
                                }
                                error={
                                    error && !placement.channelName.trim()
                                        ? "Впишите название"
                                        : undefined
                                }
                            />
                        )}
                    </AdminField>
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
                </div>

                <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_110px_minmax(0,1fr)_auto]">
                    <AdminField label="Цена для клиента, ₽">
                        <AdminInput
                            inputMode="decimal"
                            placeholder="300 000"
                            value={placement.clientPrice}
                            onChange={(event) => {
                                const next = costInput(
                                    event.target.value,
                                    placement.commissionPercent,
                                );
                                onChange({
                                    clientPrice: event.target.value,
                                    ...(next !== null && { cost: next }),
                                });
                            }}
                            error={badPrice(placement.clientPrice)}
                        />
                    </AdminField>
                    <AdminField label="Наш %">
                        <AdminInput
                            inputMode="decimal"
                            placeholder={DEFAULT_PERCENT}
                            value={
                                placement.ownChannel
                                    ? ""
                                    : placement.commissionPercent
                            }
                            disabled={placement.ownChannel}
                            onChange={(event) => {
                                const next = costInput(
                                    placement.clientPrice,
                                    event.target.value,
                                );
                                onChange({
                                    commissionPercent: event.target.value,
                                    ...(next !== null && { cost: next }),
                                });
                            }}
                            error={
                                error &&
                                placement.commissionPercent.trim() &&
                                parsePercent(placement.commissionPercent) ===
                                    null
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
                    <AdminCheckbox
                        className="min-h-[52px] lg:mt-7"
                        label="Наш канал"
                        checked={placement.ownChannel}
                        disabled={placement.paid}
                        onChange={(ownChannel) => onChange({ ownChannel })}
                    />
                </div>

                {methods.length > 1 && (
                    <AdminField label="Куда платит клиент" as="div">
                        <PayMethodTiles
                            value={placement.payMethod}
                            methods={methods}
                            onChange={(payMethod) => onChange({ payMethod })}
                        />
                    </AdminField>
                )}

                <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                    <AdminField label="Токен рекламы (erid), необязательно">
                        <AdminInput
                            maxLength={100}
                            placeholder="Если есть"
                            value={placement.erid}
                            onChange={(event) =>
                                onChange({ erid: event.target.value })
                            }
                        />
                    </AdminField>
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
    const [creatingClient, setCreatingClient] = useState(false);
    // Имя из заявки или подборки: подсказка, клиента всё равно выбирают из базы
    const suggestedClient = draft.clientId ? "" : draft.client.trim();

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
        Boolean(draft.clientId) &&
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
            clientId: draft.clientId ?? undefined,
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

    const addPlacement = () =>
        patch({ placements: [...draft.placements, emptyPlacement()] });
    const margin = total - cost;

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                title={id ? `РК №${id}` : "Новая РК"}
                description="Клиент, условия и каналы, в которых он размещается"
                className="mb-1"
                actions={
                    <AdminButton
                        variant="secondary"
                        onClick={() => router.back()}
                    >
                        Отмена
                    </AdminButton>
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

            <AdminSectionCard
                eyebrow="Шаг 1"
                title="Клиент и условия"
                description="РК всегда привязана к клиенту из базы"
            >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField
                        label="Клиент"
                        as="div"
                        hint={
                            suggestedClient
                                ? `Из заявки: «${suggestedClient}». Выберите его в базе или создайте карточку`
                                : undefined
                        }
                    >
                        <div className="flex items-start gap-2">
                            <div className="min-w-0 flex-1">
                                <ClientPicker
                                    value={{
                                        clientId: draft.clientId,
                                        name: draft.client,
                                    }}
                                    onChange={({ clientId, name }) =>
                                        patch({ clientId, client: name })
                                    }
                                    error={
                                        showErrors && !draft.clientId
                                            ? "Выберите клиента"
                                            : undefined
                                    }
                                />
                            </div>
                            <AdminIconButton
                                label="Новый клиент"
                                className="mt-1.5 h-11 w-11"
                                onClick={() => setCreatingClient(true)}
                            >
                                <UserPlus size={17} />
                            </AdminIconButton>
                        </div>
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
                        label="Сумма РК, ₽"
                        hint="Складывается из размещений. Впишите, только если сумма другая, например со скидкой"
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
                    <AdminCheckbox
                        className="md:mt-7"
                        label="С РК платим рекламный сбор"
                        checked={draft.levyApplies}
                        onChange={(levyApplies) => patch({ levyApplies })}
                    />
                    <AdminField
                        label="Заметка, необязательно"
                        className="md:col-span-2"
                    >
                        <AdminTextarea
                            rows={2}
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
                eyebrow="Шаг 2"
                title={`Размещения${draft.placements.length ? ` · ${draft.placements.length}` : ""}`}
                description="Каждый канал отдельной карточкой: цена для клиента, наш процент и сколько отдаём админу"
            >
                <ul className="grid gap-3">
                    {draft.placements.map((item, index) => (
                        <PlacementFields
                            key={item.key}
                            index={index}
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
                <button
                    type="button"
                    onClick={addPlacement}
                    className={cn(
                        "flex w-full cursor-pointer items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-line py-5 text-[15px] font-medium text-muted transition duration-200 hover:border-accent hover:bg-accent-soft hover:text-accent",
                        draft.placements.length > 0 && "mt-3",
                    )}
                >
                    <Plus size={18} />
                    {draft.placements.length
                        ? "Добавить ещё канал"
                        : "Добавить канал"}
                </button>
            </AdminSectionCard>

            <div className="sticky bottom-4 z-40">
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-[22px] bg-card px-6 py-4 text-[15px] shadow-float">
                    <span className="text-muted">
                        Клиент платит{" "}
                        <b className="font-semibold text-ink tabular-nums">
                            {format.rub(total)}
                        </b>
                    </span>
                    <span className="text-muted">
                        Каналам{" "}
                        <b className="font-semibold text-ink tabular-nums">
                            {format.rub(cost)}
                        </b>
                    </span>
                    <span className="text-muted">
                        Маржа{" "}
                        <b
                            className={cn(
                                "font-semibold tabular-nums",
                                margin < 0 ? "text-danger" : "text-accent",
                            )}
                        >
                            {format.rub(margin)}
                        </b>
                    </span>
                    <AdminButton
                        className="ml-auto"
                        onClick={submit}
                        loading={save.isPending}
                    >
                        {id ? "Сохранить РК" : "Создать РК"}
                    </AdminButton>
                </div>
            </div>

            {creatingClient && (
                <ClientDialog
                    defaultName={suggestedClient}
                    onClose={() => setCreatingClient(false)}
                    onSaved={(client) =>
                        patch({ clientId: client.id, client: client.name })
                    }
                />
            )}
        </div>
    );
};
