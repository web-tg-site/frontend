"use client";

import { ChartColumnBig } from "lucide-react";
import type { ReactNode } from "react";
import { format, useSiteAnalytics, type SiteAnalytics } from "@/entities/crm";
import {
    AdminEmptyState,
    AdminLoading,
    AdminMetricCard,
    AdminPageHeader,
    AdminPeriodPicker,
    AdminSectionCard,
    type AdminMetricTone,
} from "@/shared/admin";
import {
    formatChangePercent,
    useReportPeriodSearchParams,
} from "@/shared/lib/report-period";
import { cn } from "@/shared/utils";
import { VisitsChart } from "./visits-chart";

const DEVICES: Record<string, string> = {
    mobile: "Телефоны",
    desktop: "Компьютеры",
    tablet: "Планшеты",
};

const PAGE_NAMES: Record<string, string> = {
    "/": "Главная",
    "/catalog": "Каталог",
    "/my-collections": "Мои подборки",
};

const toneOf = (change: number | null): AdminMetricTone =>
    !change ? "neutral" : change > 0 ? "positive" : "negative";

const Table = ({
    head,
    rows,
    empty,
}: {
    head: string[];
    rows: { key: string; cells: ReactNode[] }[];
    empty: string;
}) =>
    rows.length === 0 ? (
        <p className="text-[13px] text-muted">{empty}</p>
    ) : (
        <div className="custom-scrollbar overflow-x-auto">
            <table className="w-full text-left text-[13px] tabular-nums">
                <thead className="text-xs text-muted">
                    <tr className="border-b border-line">
                        {head.map((title, index) => (
                            <th
                                key={title}
                                className={cn(
                                    "py-2 font-medium",
                                    index > 0 && "pl-3 text-right",
                                )}
                            >
                                {title}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr
                            key={row.key}
                            className="border-b border-line-soft last:border-0"
                        >
                            {row.cells.map((cell, index) => (
                                <td
                                    key={head[index]}
                                    className={cn(
                                        "py-2.5",
                                        index > 0
                                            ? "pl-3 text-right whitespace-nowrap"
                                            : "font-medium",
                                    )}
                                >
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

const Bars = ({
    items,
}: {
    items: { key: string; label: string; value: number; note: string }[];
}) => {
    const max = Math.max(1, ...items.map((item) => item.value));
    return (
        <ol className="grid gap-3.5">
            {items.map((item) => (
                <li
                    key={item.key}
                    className="grid grid-cols-[minmax(110px,190px)_1fr_auto_52px] items-center gap-3 text-[13px]"
                >
                    <span className="text-muted">{item.label}</span>
                    <span className="h-3 overflow-hidden rounded-full bg-surface-2">
                        <span
                            className="block h-full rounded-full bg-accent"
                            style={{
                                width: `${(item.value / max) * 100}%`,
                                minWidth: item.value > 0 ? 4 : 0,
                            }}
                        />
                    </span>
                    <b className="min-w-8 text-right font-semibold tabular-nums">
                        {format.count(item.value)}
                    </b>
                    <span className="text-right text-muted tabular-nums">
                        {item.note}
                    </span>
                </li>
            ))}
        </ol>
    );
};

const Report = ({ data }: { data: SiteAnalytics }) => {
    const key = data.period.key;
    const showMoney = data.sources.some((item) => item.received !== null);

    const counter = (
        label: string,
        value: SiteAnalytics["visitors"],
        fallback: string,
    ) => (
        <AdminMetricCard
            label={label}
            value={format.count(value.count)}
            hint={
                value.previousCount
                    ? (formatChangePercent(value.changePercent, key) ??
                      fallback)
                    : fallback
            }
            hintTone={
                value.previousCount ? toneOf(value.changePercent) : "neutral"
            }
        />
    );

    return (
        <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {counter("Посетители", data.visitors, "Разные люди за период")}
                {counter(
                    "Визиты",
                    data.visits,
                    `Просмотров страниц: ${format.count(data.pageViews.count)}`,
                )}
                {counter("Заявки", data.leads, "Отправленные формы")}
                <AdminMetricCard
                    emphasis
                    label="Конверсия в заявку"
                    value={format.percent(data.conversion.percent)}
                    hint={
                        data.conversion.previousPercent === null
                            ? "Из посетителя в заявку"
                            : `Было ${format.percent(data.conversion.previousPercent)}`
                    }
                />
            </div>

            <AdminSectionCard
                title="Посетители по дням"
                description="Наведите на столбик, чтобы увидеть визиты и заявки за день"
            >
                <VisitsChart days={data.byDay} />
            </AdminSectionCard>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <AdminSectionCard
                    title="Путь до сделки"
                    description="Процент от всех, кто зашёл на сайт"
                >
                    <Bars
                        items={data.funnel.map((step) => ({
                            key: step.key,
                            label: step.label,
                            value: step.count,
                            note: format.percent(
                                (step.count / (data.funnel[0].count || 1)) *
                                    100,
                            ),
                        }))}
                    />
                </AdminSectionCard>

                <AdminSectionCard
                    title="Откуда приходят"
                    description="Визиты, заявки и сделки по источникам"
                >
                    <Table
                        empty="За этот период визитов нет."
                        head={[
                            "Источник",
                            "Визиты",
                            "Заявки",
                            "Сделки",
                            ...(showMoney ? ["Получено"] : []),
                        ]}
                        rows={data.sources.map((item) => ({
                            key: item.kind,
                            cells: [
                                <span key="name">
                                    {item.label}
                                    <small className="block text-xs font-normal text-muted">
                                        {item.kind !== "direct" &&
                                            item.top
                                                .map(
                                                    (top) =>
                                                        `${top.label} ${format.count(top.visits)}`,
                                                )
                                                .join(", ")}
                                    </small>
                                </span>,
                                format.count(item.visits),
                                format.count(item.leads),
                                format.count(item.deals),
                                ...(showMoney
                                    ? [format.rub(item.received ?? 0)]
                                    : []),
                            ],
                        }))}
                    />
                </AdminSectionCard>

                <AdminSectionCard
                    title="Популярные страницы"
                    description="Что на сайте открывают чаще всего"
                >
                    <Table
                        empty="За этот период просмотров нет."
                        head={["Страница", "Просмотры", "Посетители"]}
                        rows={data.pages.map((item) => ({
                            key: item.path,
                            cells: [
                                <a
                                    key="page"
                                    href={`https://sway-media.ru${item.path}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="break-all hover:text-accent"
                                >
                                    {item.title ??
                                        PAGE_NAMES[item.path] ??
                                        item.path}
                                </a>,
                                format.count(item.views),
                                format.count(item.visitors),
                            ],
                        }))}
                    />
                </AdminSectionCard>

                {/* Устройства прижаты к низу, чтобы обе колонки кончались вровень */}
                <div className="flex flex-col gap-4">
                    <AdminSectionCard
                        className="flex-1"
                        title="Интерес к категориям"
                        description="Просмотры карточек каналов и добавления в подборку"
                    >
                        <Table
                            empty="Карточки каналов за этот период не открывали."
                            head={["Категория", "Просмотры", "В подборку"]}
                            rows={data.categories.map((item) => ({
                                key: item.name,
                                cells: [
                                    item.name,
                                    format.count(item.views),
                                    format.count(item.adds),
                                ],
                            }))}
                        />
                    </AdminSectionCard>
                    <AdminSectionCard title="Устройства">
                        <Bars
                            items={data.devices.map((item) => ({
                                key: item.device,
                                label: DEVICES[item.device] ?? item.device,
                                value: item.visits,
                                note: format.percent(item.percent),
                            }))}
                        />
                    </AdminSectionCard>
                </div>
            </div>
        </>
    );
};

export const AdminAnalytics = () => {
    const { state, setState } = useReportPeriodSearchParams();
    const { data, isLoading, isFetching } = useSiteAnalytics(state);

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                className="mb-1"
                title="Аналитика"
                description={
                    data?.trackingSince
                        ? `Собственный счётчик сайта, данные с ${format.day(data.trackingSince)}. Дни по Москве`
                        : "Собственный счётчик сайта. Дни по Москве"
                }
            />
            <AdminPeriodPicker
                value={state}
                onChange={setState}
                resolved={data?.period}
                pending={isFetching}
            />
            {isLoading ? (
                <AdminLoading title="Считаем визиты..." />
            ) : !data ? (
                <p className="py-20 text-center text-muted">
                    Не удалось загрузить аналитику
                </p>
            ) : !data.trackingSince ? (
                <AdminEmptyState
                    className="bg-card"
                    icon={<ChartColumnBig size={20} />}
                    title="Данных пока нет"
                    description="Счётчик начнёт показывать цифры после первых визитов на сайт."
                />
            ) : (
                <Report data={data} />
            )}
        </div>
    );
};
