"use client";

import { useState } from "react";
import {
    ClientPicker,
    crmApi,
    format,
    PAY_METHODS,
    payMethodsFor,
    useCrmAction,
    useDeals,
    useManagers,
    type ClientChoice,
    type PayMethod,
} from "@/entities/crm";
import { useAdminChannels } from "@/page/admin-channels/api/use-admin-channels";
import {
    AdminCheckbox,
    AdminField,
    AdminInput,
    AdminModal,
    AdminSegmentedControl,
    AdminSelect,
} from "@/shared/admin";
import { todayMskIso } from "@/shared/lib/report-period";
import { getErrorMessage, parseRubles } from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";

const OTHER_CHANNEL = "other";
const NEW_CAMPAIGN = "new";

type PaidState = "debt" | "paid";

const parsePercent = (value: string) => {
    const number = Number(value.replace(",", ".").trim());
    return value.trim() &&
        Number.isFinite(number) &&
        number >= 0 &&
        number <= 100
        ? number
        : null;
};

/**
 * Продажа одной строкой, в том же порядке, что в «SM Продажи»:
 * канал, клиент, дата выхода, сумма, куда платит, оплачено или долг, кто продал.
 * Юрлицо и контакты подтягиваются из карточки клиента, выплата админу — из нашего процента.
 */
export const QuickSaleModal = ({
    onClose,
    onSaved,
}: {
    onClose: () => void;
    onSaved: (dealId: number) => void;
}) => {
    const { data: profile } = useAdminProfile();
    const { data: channels = [], isLoading: channelsLoading } =
        useAdminChannels();
    const { data: deals = [] } = useDeals();
    const managers = useManagers();
    const methods = payMethodsFor(profile?.access, profile?.type === "founder");

    const [channelId, setChannelId] = useState<number | null>(null);
    const [customChannel, setCustomChannel] = useState(false);
    const [channelName, setChannelName] = useState("");
    const [client, setClient] = useState<ClientChoice>({
        clientId: null,
        name: "",
    });
    const [campaign, setCampaign] = useState<number | typeof NEW_CAMPAIGN>(
        NEW_CAMPAIGN,
    );
    const [publishAt, setPublishAt] = useState(todayMskIso());
    const [price, setPrice] = useState("");
    const [percent, setPercent] = useState("10");
    const [ownChannel, setOwnChannel] = useState(false);
    const [payMethod, setPayMethod] = useState<PayMethod>("ip");
    const [paid, setPaid] = useState<PaidState>("debt");
    const [sellerId, setSellerId] = useState<number | null>(
        profile?.id ?? null,
    );
    const [terms, setTerms] = useState("");
    const [showErrors, setShowErrors] = useState(false);

    const save = useCrmAction(crmApi.quickSale, {
        success: "Продажа записана",
        silentError: true,
        onDone: (deal) => onSaved(deal.id),
    });

    const kopecks = parseRubles(price);
    const share = parsePercent(percent);
    const cost =
        ownChannel || kopecks === null || share === null
            ? 0
            : Math.round((kopecks * (100 - share)) / 100);
    const openCampaigns = client.clientId
        ? deals.filter(
              (deal) =>
                  deal.clientId === client.clientId &&
                  !deal.cancelled &&
                  deal.stage !== "done",
          )
        : [];

    const errors = {
        channel: !channelName.trim() ? "Укажите канал" : undefined,
        client:
            !client.clientId && !client.name.trim()
                ? "Укажите клиента"
                : undefined,
        price:
            kopecks === null || kopecks <= 0 ? "Сумма больше нуля" : undefined,
        percent: !ownChannel && share === null ? "От 0 до 100" : undefined,
        publishAt: !publishAt ? "Укажите дату" : undefined,
    };
    const valid = Object.values(errors).every((error) => !error);
    const shown = (error?: string) => (showErrors ? error : undefined);

    const submit = () => {
        setShowErrors(true);
        if (!valid || kopecks === null) return;
        save.mutate({
            ...(campaign !== NEW_CAMPAIGN
                ? { dealId: campaign }
                : client.clientId
                  ? { clientId: client.clientId }
                  : { clientName: client.name.trim() }),
            ...(channelId !== null && { channelId }),
            channelName: channelName.trim(),
            publishAt,
            clientPrice: kopecks,
            commissionPercent: ownChannel ? null : share,
            ownChannel,
            payMethod,
            paid: paid === "paid",
            // Оплата не может быть в будущем: заплатили раньше выхода — сегодня
            ...(paid === "paid" && {
                paidAt: publishAt > todayMskIso() ? todayMskIso() : publishAt,
            }),
            sellerId,
            terms: terms.trim() || undefined,
        });
    };

    return (
        <AdminModal
            isOpen
            title="Продажа"
            confirmText="Записать продажу"
            loading={save.isPending}
            error={getErrorMessage(save.error)}
            onClose={onClose}
            onConfirm={submit}
        >
            <AdminField label="Канал" as="div">
                <AdminSelect
                    isSearchable
                    isLoading={channelsLoading}
                    placeholder="Выберите канал"
                    value={customChannel ? OTHER_CHANNEL : channelId}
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
                    onChange={(value) => {
                        if (value === OTHER_CHANNEL || value === null) {
                            setCustomChannel(value === OTHER_CHANNEL);
                            setChannelId(null);
                            setChannelName("");
                            return;
                        }
                        const channel = channels.find(
                            (item) => Number(item.id) === value,
                        );
                        setCustomChannel(false);
                        setChannelId(Number(value));
                        setChannelName(channel?.name ?? "");
                        if (!price && channel?.price) {
                            setPrice(String(channel.price));
                        }
                    }}
                    error={!customChannel ? shown(errors.channel) : undefined}
                />
                {customChannel && (
                    <AdminInput
                        autoFocus
                        placeholder="Название канала"
                        maxLength={200}
                        value={channelName}
                        onChange={(event) => setChannelName(event.target.value)}
                        error={shown(errors.channel)}
                    />
                )}
            </AdminField>

            <AdminField label="Клиент" as="div">
                <ClientPicker
                    value={client}
                    onChange={(value) => {
                        setClient(value);
                        setCampaign(NEW_CAMPAIGN);
                    }}
                    error={shown(errors.client)}
                />
            </AdminField>

            {openCampaigns.length > 0 && (
                <AdminField label="РК" as="div">
                    <AdminSelect
                        value={campaign}
                        options={[
                            { value: NEW_CAMPAIGN, label: "Новая РК" },
                            ...openCampaigns.map((deal) => ({
                                value: deal.id,
                                label: `${deal.name} · №${deal.id} · ${format.rub(deal.total)}`,
                            })),
                        ]}
                        onChange={(value) =>
                            setCampaign(
                                value === NEW_CAMPAIGN || value === null
                                    ? NEW_CAMPAIGN
                                    : Number(value),
                            )
                        }
                    />
                </AdminField>
            )}

            <div className="grid grid-cols-2 gap-3">
                <AdminField label="Дата выхода поста">
                    <AdminInput
                        type="date"
                        value={publishAt}
                        onChange={(event) => setPublishAt(event.target.value)}
                        error={shown(errors.publishAt)}
                    />
                </AdminField>
                <AdminField label="Сумма продажи, ₽">
                    <AdminInput
                        inputMode="decimal"
                        placeholder="300 000"
                        value={price}
                        onChange={(event) => setPrice(event.target.value)}
                        error={shown(errors.price)}
                    />
                </AdminField>
                <AdminField
                    label="Наш %"
                    hint={
                        ownChannel
                            ? "Свой канал: админу не платим"
                            : `Админу ${format.rub(cost)}, нам ${format.rub((kopecks ?? 0) - cost)}`
                    }
                >
                    <AdminInput
                        inputMode="decimal"
                        disabled={ownChannel}
                        value={ownChannel ? "" : percent}
                        onChange={(event) => setPercent(event.target.value)}
                        error={shown(errors.percent)}
                    />
                </AdminField>
                <AdminCheckbox
                    className="min-h-[52px] self-end"
                    label="Наш канал"
                    checked={ownChannel}
                    onChange={setOwnChannel}
                />
            </div>

            {methods.length > 1 && (
                <AdminField label="Куда платит клиент" as="div">
                    <AdminSegmentedControl<PayMethod>
                        size="sm"
                        tone="muted"
                        aria-label="Куда платит клиент"
                        value={payMethod}
                        onChange={setPayMethod}
                        options={methods.map((value) => ({
                            value,
                            label: PAY_METHODS[value],
                        }))}
                    />
                </AdminField>
            )}

            <AdminField label="Оплата" as="div">
                <AdminSegmentedControl<PaidState>
                    size="sm"
                    tone="muted"
                    aria-label="Клиент уже заплатил?"
                    value={paid}
                    onChange={setPaid}
                    options={[
                        { value: "debt", label: "Долг" },
                        { value: "paid", label: "Оплачено" },
                    ]}
                />
            </AdminField>

            <AdminField label="Кто продал" as="div">
                <AdminSelect
                    isLoading={managers.isLoading}
                    placeholder="Не указан"
                    value={sellerId}
                    options={(managers.data ?? []).map((item) => ({
                        value: item.id,
                        label: item.name,
                    }))}
                    onChange={(value) =>
                        setSellerId(value === null ? null : Number(value))
                    }
                />
            </AdminField>

            <AdminField label="Условия">
                <AdminInput
                    placeholder="Необязательно"
                    maxLength={1000}
                    value={terms}
                    onChange={(event) => setTerms(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};
