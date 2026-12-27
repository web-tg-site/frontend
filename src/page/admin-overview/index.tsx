"use client";

import Link from "next/link";
import { Children, type ReactNode } from "react";
import {
    DEAL_STAGES,
    format,
    LEAD_STATUSES,
    useOverview,
    type Overview,
} from "@/entities/crm";
import {
    AdminBadge,
    AdminButton,
    AdminLoading,
    AdminMetricCard,
    AdminPageHeader,
    AdminPeriodPicker,
    AdminSectionCard,
    type AdminMetricTone,
} from "@/shared/admin";
import {
    calcChangePercent,
    formatChangePercent,
    useReportPeriodSearchParams,
    type ReportPeriodResponse,
} from "@/shared/lib/report-period";
import { cn } from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";

const LINK_CLASS =
    "text-[13px] font-medium text-accent underline-offset-4 hover:underline";
const ROW_CLASS =
    "-mx-3 flex items-center justify-between gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-surface-2";

/** Больше клиентов — хорошо, больше расходов — плохо, налоги просто растут за выручкой. */
type Direction = "up" | "down" | "none";

const toneOf = (change: number | null, good: Direction): AdminMetricTone => {
    if (!change || good === "none") return "neutral";
    return change > 0 === (good === "up") ? "positive" : "negative";
};

/** Изменение к прошлому периоду; если сравнивать не с чем — пояснение. */
const compare = (
    period: ReportPeriodResponse,
    current: number,
    previous: number | null | undefined,
    fallback: string,
    good: Direction = "up",
) => {
    if (!previous) return { hint: fallback };
    const change = calcChangePercent(current, previous);
    return {
        hint: formatChangePercent(change, period) ?? fallback,
        hintTone: toneOf(change, good),
    };
};

const COLUMNS: Record<number, string> = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-2 xl:grid-cols-4",
};

/** Плитки в один ровный ряд, сколько бы их ни было открыто сотруднику. */
const Tiles = ({ children }: { children: ReactNode }) => {
    const tiles = Children.toArray(children);
    return (
        tiles.length > 0 && (
            <div
                className={cn("grid grid-cols-1 gap-3", COLUMNS[tiles.length])}
            >
                {tiles}
            </div>
        )
    );
};

const Money = ({
    period,
    finance: { totals, previous, ratesMissing },
}: {
    period: ReportPeriodResponse;
    finance: NonNullable<Overview["finance"]>;
}) => (
    <Tiles>
        <AdminMetricCard
            label="Выручка"
            value={format.rub(totals.revenue)}
            {...compare(
                period,
                totals.revenue,
                previous?.revenue,
                "Деньги, которые пришли от клиентов",
            )}
        />
        <AdminMetricCard
            label="Расходы"
            value={format.rub(totals.expenses)}
            {...compare(
                period,
                totals.expenses,
                previous?.expenses,
                "Каналам, на сделки и общие",
                "down",
            )}
        />
        <AdminMetricCard
            label="Налоги"
            value={format.rub(totals.taxes)}
            {...(ratesMissing
                ? {
                      hint: (
                          <Link
                              href="/admin/finance/settings"
                              className="underline underline-offset-4"
                          >
                              Задайте ставки, иначе налог не посчитать
                          </Link>
                      ),
                      hintTone: "warning" as const,
                  }
                : compare(
                      period,
                      totals.taxes,
                      previous?.taxes,
                      "Вместе с рекламным сбором",
                      "none",
                  ))}
        />
        <AdminMetricCard
            emphasis
            label="Чистая прибыль"
            value={format.rub(totals.net)}
            {...(ratesMissing
                ? { hint: "Завышена: налоги посчитаны не полностью" }
                : compare(
                      period,
                      totals.net,
                      previous?.net,
                      "Выручка минус расходы и налоги",
                  ))}
        />
    </Tiles>
);

const Dashboard = ({ data }: { data: Overview }) => {
    const { data: profile } = useAdminProfile();
    const access = profile?.access ?? [];
    const { period, finance, leads, site } = data;

    return (
        <>
            {finance && <Money period={period} finance={finance} />}

            <Tiles>
                {site && (
                    <AdminMetricCard
                        label="Посетители сайта"
                        value={format.count(site.visitors.count)}
                        {...compare(
                            period,
                            site.visitors.count,
                            site.visitors.previousCount,
                            "Разные люди за период",
                        )}
                    />
                )}
                {leads && (
                    <AdminMetricCard
                        label="Заявки с сайта"
                        value={format.count(leads.count)}
                        {...compare(
                            period,
                            leads.count,
                            leads.previousCount,
                            "Без спама",
                        )}
                    />
                )}
                {site && (
                    <AdminMetricCard
                        label="Конверсия в заявку"
                        value={format.percent(site.conversion.percent)}
                        hint={
                            site.conversion.previousPercent === null
                                ? "Доля посетителей, оставивших заявку"
                                : `Было ${format.percent(site.conversion.previousPercent)}`
                        }
                        hintTone={toneOf(site.conversion.changePoints, "up")}
                    />
                )}
                {finance ? (
                    <AdminMetricCard
                        label="Клиенты с оплатой"
                        value={format.count(finance.clients.total)}
                        hint={
                            period.key === "all"
                                ? "Все, кто хоть раз заплатил"
                                : `Новых: ${format.count(finance.clients.fresh)}, повторных: ${format.count(finance.clients.total - finance.clients.fresh)}`
                        }
                    />
                ) : (
                    data.openDeals !== null && (
                        <AdminMetricCard
                            label="Открытые сделки"
                            value={format.count(data.openDeals)}
                            hint="Сейчас в работе"
                        />
                    )
                )}
            </Tiles>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {data.latestLeads && (
                    <AdminSectionCard
                        title="Последние заявки"
                        description={
                            data.newLeads
                                ? `Ждут ответа: ${format.count(data.newLeads)}`
                                : "Все заявки разобраны"
                        }
                        actions={
                            <Link href="/admin/leads" className={LINK_CLASS}>
                                Все заявки
                            </Link>
                        }
                    >
                        {data.latestLeads.length === 0 && (
                            <p className="text-[13px] text-muted">
                                Заявки с сайта появятся здесь сразу после
                                отправки формы.
                            </p>
                        )}
                        {data.latestLeads.map((lead) => (
                            <Link
                                key={lead.id}
                                href={`/admin/leads?id=${lead.id}`}
                                className={ROW_CLASS}
                            >
                                <span className="min-w-0">
                                    <b className="block truncate text-[15px] font-medium">
                                        {lead.name || lead.telegram}
                                    </b>
                                    <small className="text-xs text-muted">
                                        {format.moment(lead.createdAt)}
                                        {lead.sourceLabel &&
                                            ` · ${lead.sourceLabel}`}
                                    </small>
                                </span>
                                <AdminBadge
                                    tone={LEAD_STATUSES[lead.status].tone}
                                >
                                    {LEAD_STATUSES[lead.status].label}
                                </AdminBadge>
                            </Link>
                        ))}
                    </AdminSectionCard>
                )}

                {data.latestDeals && (
                    <AdminSectionCard
                        title="Сделки в работе"
                        description={`Открыто: ${format.count(data.openDeals ?? 0)}. Ждём от клиентов: ${format.rub(data.clientDebt ?? 0)}`}
                        actions={
                            <Link href="/admin/deals" className={LINK_CLASS}>
                                Все сделки
                            </Link>
                        }
                    >
                        {data.latestDeals.length === 0 && (
                            <p className="text-[13px] text-muted">
                                Открытых сделок нет. Сделку можно создать из
                                заявки, подборки или вручную.
                            </p>
                        )}
                        {data.latestDeals.map((deal) => (
                            <Link
                                key={deal.id}
                                href={`/admin/deals/${deal.id}`}
                                className={ROW_CLASS}
                            >
                                <span className="min-w-0">
                                    <b className="block truncate text-[15px] font-medium">
                                        {deal.client}
                                    </b>
                                    <small className="text-xs text-muted">
                                        {format.rub(deal.total)}
                                    </small>
                                </span>
                                <AdminBadge tone={DEAL_STAGES[deal.stage].tone}>
                                    {DEAL_STAGES[deal.stage].label}
                                </AdminBadge>
                            </Link>
                        ))}
                    </AdminSectionCard>
                )}
            </div>

            {!finance && (
                <AdminSectionCard title="Сайт">
                    <div className="flex flex-wrap gap-x-10 gap-y-3 text-[15px]">
                        <Link
                            href={
                                access.includes("catalog")
                                    ? "/admin/channels"
                                    : "/admin/catalog"
                            }
                            className="hover:text-accent"
                        >
                            <b className="font-semibold">
                                {format.count(data.channels)}
                            </b>{" "}
                            <span className="text-muted">
                                каналов в каталоге
                            </span>
                        </Link>
                        {access.includes("selections") && (
                            <Link
                                href="/admin/personal-selection"
                                className="hover:text-accent"
                            >
                                <b className="font-semibold">
                                    {format.count(data.selections)}
                                </b>{" "}
                                <span className="text-muted">
                                    подборок для клиентов
                                </span>
                            </Link>
                        )}
                    </div>
                </AdminSectionCard>
            )}
        </>
    );
};

/** Сводка о бизнесе за период: деньги, сайт и клиенты на одном экране. */
export const AdminOverview = () => {
    const { state, setState } = useReportPeriodSearchParams();
    const { data, isLoading, isError, isFetching, refetch } =
        useOverview(state);

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                title="Дашборд"
                description="Как идут дела за выбранный период"
                className="mb-1"
            />
            <AdminPeriodPicker
                value={state}
                onChange={setState}
                resolved={data?.period}
                pending={isFetching}
            />

            {isLoading ? (
                <AdminLoading title="Собираем дашборд..." />
            ) : isError || !data ? (
                <div className="py-20 text-center text-muted">
                    <p className="mb-4">Не удалось загрузить дашборд</p>
                    <AdminButton className="mx-auto" onClick={() => refetch()}>
                        Повторить
                    </AdminButton>
                </div>
            ) : (
                <Dashboard data={data} />
            )}
        </div>
    );
};
