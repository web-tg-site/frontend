"use client";

import { useState } from "react";
import { CalendarPlus, X } from "lucide-react";
import {
    crmApi,
    format,
    PayMethodPicker,
    payMethodsFor,
    useCrmAction,
    convertInput,
    useUsdtRate,
    usdToRub,
    type PayMethod,
    type Placement,
} from "@/entities/crm";
import { useAdminChannels } from "@/page/admin-channels/api/use-admin-channels";
import { channelOptions } from "./channel-options";
import { UsdtRateNote } from "./usdt-rate-note";
import {
    AdminCheckbox,
    AdminDatePicker,
    AdminTimePicker,
    AdminField,
    AdminInput,
    AdminModal,
    AdminSelect,
} from "@/shared/admin";
import {
    getErrorMessage,
    parseRubles,
    toRublesInput,
} from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { costInput, DEFAULT_PERCENT } from "./deal-form";

/** Канал, которого нет в каталоге сайта */
const OTHER_CHANNEL = "other";

interface PostDraft {
    key: string;
    publishAt: string;
    publishTime: string;
}

const newPost = (publishAt = "", publishTime = ""): PostDraft => ({
    key: crypto.randomUUID(),
    publishAt,
    publishTime,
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

/**
 * Одно размещение в РК: канал, посты по датам, цена для клиента за все посты,
 * наш процент и выплата админу.
 */
export const PlacementDialog = ({
    dealId,
    placement,
    number,
    onClose,
}: {
    dealId: number;
    placement?: Placement;
    /** Номер карточки в РК: «Размещение 3» */
    number: number;
    onClose: () => void;
}) => {
    const { data: profile } = useAdminProfile();
    const methods = payMethodsFor(profile?.access, profile?.type === "founder");
    const { data: channels = [], isLoading } = useAdminChannels();

    const [channelId, setChannelId] = useState<number | null>(
        placement?.channelId ?? null,
    );
    const [channelName, setChannelName] = useState(
        placement?.channelName ?? "",
    );
    const [custom, setCustom] = useState(
        Boolean(placement && placement.channelId === null),
    );
    const [formatText, setFormatText] = useState(placement?.format ?? "");
    const [posts, setPosts] = useState<PostDraft[]>(
        placement?.posts.length
            ? placement.posts.map((post) =>
                  newPost(post.publishAt ?? "", post.publishTime ?? ""),
              )
            : [newPost()],
    );
    // Суммы размещения в USDT храним в рублях вместе с курсом,
    // а в окне показываем снова в долларах по тому же курсу
    const savedRate =
        placement?.payMethod === "usdt" ? placement.usdtRate : null;
    const inInput = (kopecks?: number) =>
        savedRate && kopecks !== undefined
            ? toRublesInput(Math.round(kopecks / savedRate))
            : toRublesInput(kopecks);
    const [clientPrice, setClientPrice] = useState(
        inInput(placement?.clientPrice),
    );
    const [percent, setPercent] = useState(
        placement
            ? placement.commissionPercent === null
                ? ""
                : String(placement.commissionPercent)
            : DEFAULT_PERCENT,
    );
    const [cost, setCost] = useState(inInput(placement?.cost));
    const [ownChannel, setOwnChannel] = useState(
        placement?.ownChannel ?? false,
    );
    const [payMethod, setPayMethod] = useState<PayMethod>(
        placement?.payMethod ?? "ip",
    );
    const [erid, setErid] = useState(placement?.erid ?? "");
    const [terms, setTerms] = useState(placement?.terms ?? "");
    const [showErrors, setShowErrors] = useState(false);

    const save = useCrmAction(crmApi.savePlacement, {
        success: placement ? "Размещение сохранено" : "Размещение добавлено",
        silentError: true,
        onDone: onClose,
    });

    const [keepSavedRate, setKeepSavedRate] = useState(Boolean(savedRate));
    const liveRate = useUsdtRate(methods.includes("usdt"));
    const isUsdt = payMethod === "usdt";
    const rate = isUsdt
        ? keepSavedRate && savedRate
            ? savedRate
            : (liveRate.data?.rate ?? null)
        : null;
    const rateMissing = isUsdt && !rate;

    /** Суммы в поле: рубли или доллары; дальше всё считаем в рублях */
    const typedPrice = parseRubles(clientPrice || "0");
    const typedPayout = ownChannel ? 0 : parseRubles(cost || "0");
    const toRub = (minor: number | null) =>
        minor === null
            ? null
            : isUsdt
              ? rate
                  ? usdToRub(minor, rate)
                  : null
              : minor;
    const price = toRub(typedPrice);
    const payout = toRub(typedPayout);
    const money = (minor: number) =>
        isUsdt ? format.usd(minor) : format.rub(minor);
    const unit = isUsdt ? "$" : "₽";

    const changeMethod = (next: PayMethod) => {
        const live = liveRate.data?.rate;
        if (next === "usdt" && payMethod !== "usdt" && live) {
            setClientPrice((v) => convertInput(v, live, "usd"));
            setCost((v) => convertInput(v, live, "usd"));
            setKeepSavedRate(false);
        } else if (next !== "usdt" && payMethod === "usdt" && rate) {
            setClientPrice((v) => convertInput(v, rate, "rub"));
            setCost((v) => convertInput(v, rate, "rub"));
        }
        setPayMethod(next);
    };
    const percentValue = ownChannel ? null : parsePercent(percent);
    const percentBad = !ownChannel && percent.trim() && percentValue === null;
    const count = posts.length;
    const updatePost = (key: string, patch: Partial<PostDraft>) =>
        setPosts((current) =>
            current.map((item) =>
                item.key === key ? { ...item, ...patch } : item,
            ),
        );
    const ours = (price ?? 0) - (payout ?? 0);
    const error = (bad: unknown, text: string) =>
        showErrors && bad ? text : undefined;

    const pickChannel = (value: string | number | null) => {
        if (value === OTHER_CHANNEL || value === null) {
            setCustom(value === OTHER_CHANNEL);
            setChannelId(null);
            setChannelName("");
            return;
        }
        const channel = channels.find((item) => Number(item.id) === value);
        setCustom(false);
        setChannelId(Number(value));
        setChannelName(channel?.name ?? "");
        // Цена из каталога — подсказка за один пост, уже введённую не трогаем
        if (!clientPrice && channel?.price && !rateMissing) {
            const next = String(
                rate
                    ? Math.round((channel.price * count) / rate)
                    : channel.price * count,
            );
            setClientPrice(next);
            const nextCost = costInput(next, percent);
            if (nextCost !== null) setCost(nextCost);
        }
    };

    const changePrice = (value: string) => {
        setClientPrice(value);
        const next = costInput(value, percent);
        if (next !== null) setCost(next);
    };

    const changePercent = (value: string) => {
        setPercent(value);
        const next = costInput(clientPrice, value);
        if (next !== null) setCost(next);
    };

    const submit = () => {
        setShowErrors(true);
        if (
            !channelName.trim() ||
            rateMissing ||
            typedPrice === null ||
            typedPayout === null ||
            price === null ||
            price < 0 ||
            payout === null ||
            payout < 0 ||
            percentBad
        ) {
            return;
        }
        save.mutate({
            dealId,
            id: placement?.id,
            channelId,
            channelName: channelName.trim(),
            format: formatText,
            publishAt: null,
            posts: posts.map((post) => ({
                publishAt: post.publishAt || null,
                publishTime: (post.publishAt && post.publishTime) || null,
            })),
            clientPrice: price,
            cost: payout,
            ownChannel,
            erid,
            commissionPercent: percentValue,
            terms,
            payMethod,
            usdtRate: rate,
        });
    };

    return (
        <AdminModal
            isOpen
            size="wide"
            title={
                placement
                    ? `Размещение ${number}: ${placement.channelName}`
                    : `Размещение ${number}`
            }
            confirmText={placement ? "Сохранить" : "Добавить размещение"}
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <AdminField label="Канал" as="div">
                    <AdminSelect
                        value={custom ? OTHER_CHANNEL : channelId}
                        placeholder={
                            channelId && !isLoading
                                ? channelName
                                : "Название канала"
                        }
                        isSearchable
                        isLoading={isLoading}
                        options={[
                            {
                                value: OTHER_CHANNEL,
                                label: "Нет в каталоге, впишу сам",
                            },
                            ...channelOptions(channels),
                        ]}
                        onChange={pickChannel}
                        error={error(!custom && !channelName, "Выберите канал")}
                    />
                    {custom && (
                        <AdminInput
                            autoFocus
                            placeholder="Название канала"
                            maxLength={200}
                            value={channelName}
                            onChange={(event) =>
                                setChannelName(event.target.value)
                            }
                            error={error(
                                !channelName.trim(),
                                "Впишите название",
                            )}
                        />
                    )}
                </AdminField>
                <AdminField label="Формат">
                    <AdminInput
                        placeholder="Пост 1/24"
                        maxLength={100}
                        value={formatText}
                        onChange={(event) => setFormatText(event.target.value)}
                    />
                </AdminField>
            </div>

            <AdminField
                label={`Посты · ${count}`}
                as="div"
                hint="Если в канале несколько постов, добавьте каждый со своей датой. Время по Москве, по желанию"
            >
                <ul className="grid gap-2 lg:grid-cols-2">
                    {posts.map((post, index) => (
                        <li
                            key={post.key}
                            className="flex items-center gap-2 rounded-[16px] bg-surface-2 py-1.5 pr-1.5 pl-4"
                        >
                            <span className="w-14 shrink-0 text-[13px] font-semibold text-ink">
                                Пост {index + 1}
                            </span>
                            <AdminDatePicker
                                size="sm"
                                className="min-w-0 flex-1"
                                aria-label={`Дата поста ${index + 1}`}
                                placeholder="Дата выхода"
                                value={post.publishAt}
                                onChange={(publishAt) =>
                                    updatePost(post.key, { publishAt })
                                }
                            />
                            <AdminTimePicker
                                size="sm"
                                className="w-[112px] shrink-0"
                                aria-label={`Время поста ${index + 1}`}
                                disabled={!post.publishAt}
                                value={post.publishTime}
                                onChange={(publishTime) =>
                                    updatePost(post.key, { publishTime })
                                }
                            />
                            <button
                                type="button"
                                aria-label="Убрать пост"
                                disabled={posts.length === 1}
                                onClick={() =>
                                    setPosts((current) =>
                                        current.filter(
                                            (item) => item.key !== post.key,
                                        ),
                                    )
                                }
                                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-card hover:text-danger disabled:cursor-default disabled:opacity-30"
                            >
                                <X size={15} />
                            </button>
                        </li>
                    ))}
                    <li>
                        <button
                            type="button"
                            onClick={() =>
                                setPosts((current) => [...current, newPost()])
                            }
                            className="flex h-full min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[16px] border-2 border-dashed border-line text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent"
                        >
                            <CalendarPlus size={16} /> Ещё пост
                        </button>
                    </li>
                </ul>
            </AdminField>

            {methods.length > 1 && (
                <AdminField
                    label="Куда платит клиент"
                    as="div"
                    hint={
                        isUsdt
                            ? "В USDT суммы вводятся в долларах, в рубли CRM пересчитает по курсу"
                            : undefined
                    }
                >
                    <PayMethodPicker
                        value={payMethod}
                        methods={methods}
                        onChange={changeMethod}
                    />
                </AdminField>
            )}

            <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_110px_minmax(0,1fr)]">
                <AdminField
                    label={
                        count > 1
                            ? `Цена для клиента за ${count} поста, ${unit}`
                            : `Цена для клиента, ${unit}`
                    }
                    hint={
                        count > 1 && typedPrice
                            ? `${money(Math.round(typedPrice / count))} за пост`
                            : undefined
                    }
                >
                    <AdminInput
                        inputMode="decimal"
                        placeholder={isUsdt ? "3 500" : "300 000"}
                        value={clientPrice}
                        onChange={(event) => changePrice(event.target.value)}
                        error={error(
                            typedPrice === null || typedPrice < 0,
                            "Сумма числом",
                        )}
                    />
                </AdminField>
                <AdminField label="Наш %">
                    <AdminInput
                        inputMode="decimal"
                        placeholder={DEFAULT_PERCENT}
                        value={ownChannel ? "" : percent}
                        disabled={ownChannel}
                        onChange={(event) => changePercent(event.target.value)}
                        error={error(percentBad, "От 0 до 100")}
                    />
                </AdminField>
                <AdminField
                    label={`Платим админу, ${unit}`}
                    hint={
                        count > 1 && typedPayout
                            ? `${money(Math.round(typedPayout / count))} за пост`
                            : undefined
                    }
                >
                    <AdminInput
                        inputMode="decimal"
                        placeholder="0"
                        value={ownChannel ? "0" : cost}
                        disabled={ownChannel}
                        onChange={(event) => setCost(event.target.value)}
                        error={error(
                            typedPayout === null || typedPayout < 0,
                            "Сумма числом",
                        )}
                    />
                </AdminField>
            </div>

            {isUsdt && (
                <UsdtRateNote
                    rate={rate}
                    loading={liveRate.isLoading}
                    saved={keepSavedRate && Boolean(savedRate)}
                    live={liveRate.data}
                    price={price}
                    payout={payout}
                    onUseLive={() => setKeepSavedRate(false)}
                    showError={showErrors}
                />
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-accent-soft px-4 py-3 text-[13px]">
                <AdminCheckbox
                    label="Наш канал: админу не платим"
                    checked={ownChannel}
                    disabled={Boolean(placement?.paidAt)}
                    onChange={setOwnChannel}
                />
                <span className="text-muted tabular-nums">
                    Нам остаётся{" "}
                    <b className="text-[15px] font-semibold text-accent">
                        {rateMissing ? "—" : format.rub(ours)}
                    </b>{" "}
                    ({format.share(ours, price ?? 0)})
                </span>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <AdminField label="Токен рекламы (erid), необязательно">
                    <AdminInput
                        maxLength={100}
                        placeholder="Если есть"
                        value={erid}
                        onChange={(event) => setErid(event.target.value)}
                    />
                </AdminField>
                <AdminField label="Условия, необязательно">
                    <AdminInput
                        placeholder="Например: закреп на сутки, удаление через 7 дней"
                        maxLength={1000}
                        value={terms}
                        onChange={(event) => setTerms(event.target.value)}
                    />
                </AdminField>
            </div>
        </AdminModal>
    );
};
