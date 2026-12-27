"use client";

import Link from "next/link";
import {
    DEAL_STAGES,
    format,
    LEAD_STATUSES,
    useOverview,
} from "@/entities/crm";
import {
    AdminBadge,
    AdminButton,
    AdminLoading,
    AdminMetricCard,
    AdminPageHeader,
    AdminSectionCard,
} from "@/shared/admin";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";

const LINK_CLASS =
    "text-[13px] font-medium text-accent underline-offset-4 hover:underline";
const ROW_CLASS =
    "-mx-3 flex items-center justify-between gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-surface-2";

export const AdminOverview = () => {
    const { data: profile } = useAdminProfile();
    const { data, isLoading, isError, refetch } = useOverview();

    if (isLoading) return <AdminLoading title="Собираем обзор..." />;
    if (isError || !data) {
        return (
            <div className="py-20 text-center text-muted">
                <p className="mb-4">Не удалось загрузить обзор</p>
                <AdminButton className="mx-auto" onClick={() => refetch()}>
                    Повторить
                </AdminButton>
            </div>
        );
    }

    const access = profile?.access ?? [];
    const catalogHref = access.includes("catalog")
        ? "/admin/channels"
        : "/admin/catalog";

    return (
        <div className="grid grid-cols-1 gap-4">
            <AdminPageHeader
                title="Обзор"
                description="Что требует внимания прямо сейчас"
                className="mb-1"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {data.newLeads !== null && (
                    <AdminMetricCard
                        label="Новые заявки"
                        value={format.count(data.newLeads)}
                        hint={
                            data.newLeads
                                ? "Ждут ответа"
                                : "Все заявки разобраны"
                        }
                        hintTone={data.newLeads ? "warning" : "neutral"}
                    />
                )}
                {data.openDeals !== null && data.clientDebt !== null && (
                    <AdminMetricCard
                        label="Открытые сделки"
                        value={format.count(data.openDeals)}
                        hint={`Ждём от клиентов: ${format.rub(data.clientDebt)}`}
                    />
                )}
                {data.week && (
                    <AdminMetricCard
                        label="Посетители за 7 дней"
                        value={format.count(data.week.visitors)}
                        hint={`Визитов: ${format.count(data.week.visits)}`}
                    />
                )}
                {data.money ? (
                    <AdminMetricCard
                        emphasis
                        label="Чистая прибыль за месяц"
                        value={format.rub(data.money.net)}
                        hint={
                            data.money.ratesMissing
                                ? "Ставки не заданы, прибыль завышена"
                                : `Получено: ${format.rub(data.money.received)}`
                        }
                    />
                ) : (
                    <AdminMetricCard
                        emphasis
                        label="Каналов в каталоге"
                        value={format.count(data.channels)}
                        hint={`Подборок: ${format.count(data.selections)}`}
                    />
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {data.latestLeads && (
                    <AdminSectionCard
                        title="Последние заявки"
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

            <AdminSectionCard title="Сайт">
                <div className="flex flex-wrap gap-x-10 gap-y-3 text-[15px]">
                    <Link href={catalogHref} className="hover:text-accent">
                        <b className="font-semibold">
                            {format.count(data.channels)}
                        </b>{" "}
                        <span className="text-muted">каналов в каталоге</span>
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
        </div>
    );
};
