"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Mail, Pencil, Phone, Plus, Send, Star, Trash2 } from "lucide-react";
import {
    crmApi,
    DEAL_STAGES,
    format,
    useClient,
    useCrmAction,
} from "@/entities/crm";
import {
    AdminAvatar,
    AdminBadge,
    AdminButton,
    AdminEmptyState,
    AdminLoading,
    AdminMetricCard,
    AdminPageHeader,
    AdminSectionCard,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import { ClientDialog } from "./client-dialog";

const LINK_CLASS = "text-accent hover:underline";

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="min-w-0">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="mt-0.5 text-[14px] break-words text-ink">
            {children || "—"}
        </dd>
    </div>
);

/** Российский номер: 8 или 7 и 10 цифр → +7 999 123-45-67 */
const phoneHref = (value: string) => {
    const digits = value.replace(/\D/g, "");
    return digits.length === 11 && /^[78]/.test(digits)
        ? `+7${digits.slice(1)}`
        : value.replace(/[^\d+]/g, "");
};

const formatPhone = (value: string) => {
    const href = phoneHref(value);
    const match = /^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(href);
    return match ? `+7 ${match[1]} ${match[2]}-${match[3]}-${match[4]}` : value;
};

/** Кнопка связи с контактом: иконка и значение, по нажатию открывает Telegram, звонок или почту */
const ContactButton = ({
    href,
    icon,
    label,
    external = false,
    children,
}: {
    href: string;
    icon: ReactNode;
    label: string;
    external?: boolean;
    children: ReactNode;
}) => (
    <a
        href={href}
        title={label}
        aria-label={`${label}: ${String(children)}`}
        {...(external && { target: "_blank", rel: "noreferrer" })}
        className="group inline-flex max-w-full items-center gap-2 rounded-full bg-surface py-1.5 pr-4 pl-1.5 text-[13px] font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition duration-200 hover:bg-accent hover:text-white active:scale-97"
    >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition duration-200 group-hover:bg-white/20 group-hover:text-white">
            {icon}
        </span>
        <span className="truncate">{children}</span>
    </a>
);

const telegramUrl = (value: string) =>
    value.startsWith("http")
        ? value
        : `https://t.me/${value.replace(/^@/, "")}`;

export const ClientPage = ({ id }: { id: number }) => {
    const router = useRouter();
    const { confirm } = useConfirm();
    const { data: client, isLoading } = useClient(id);
    const [editing, setEditing] = useState(false);
    const remove = useCrmAction(crmApi.deleteClient, {
        success: "Клиент удалён",
        onDone: () => router.push("/admin/clients"),
    });

    if (isLoading) return <AdminLoading />;
    if (!client) {
        return (
            <AdminEmptyState
                title="Клиент недоступен"
                description="Его удалили или у вас нет доступа к его РК."
                action={
                    <AdminButton onClick={() => router.push("/admin/clients")}>
                        Ко всем клиентам
                    </AdminButton>
                }
            />
        );
    }

    const { stats } = client;

    return (
        <div className="grid gap-4">
            <AdminPageHeader
                className="mb-1"
                title={client.name}
                description={
                    <span className="flex items-center gap-3">
                        <AdminAvatar
                            photoUrl={client.avatar}
                            name={client.name}
                            size={32}
                            letters={1}
                        />
                        {client.activity ||
                            `Клиент с ${format.moment(client.createdAt)}`}
                    </span>
                }
                actions={
                    <>
                        {stats.campaigns === 0 && (
                            <AdminButton
                                variant="secondary"
                                onClick={() =>
                                    confirm({
                                        title: "Удалить клиента?",
                                        description: `«${client.name}» и его контакты. РК у него нет.`,
                                        confirmText: "Удалить",
                                        cancelText: "Назад",
                                        onConfirm: async () => {
                                            await remove
                                                .mutateAsync(id)
                                                .catch(() => undefined);
                                        },
                                    })
                                }
                            >
                                <Trash2 size={15} /> Удалить
                            </AdminButton>
                        )}
                        <AdminButton
                            variant="secondary"
                            onClick={() => setEditing(true)}
                        >
                            <Pencil size={15} /> Изменить
                        </AdminButton>
                        <AdminButton
                            onClick={() =>
                                router.push(`/admin/deals/create?client=${id}`)
                            }
                        >
                            <Plus size={15} /> Новая РК
                        </AdminButton>
                    </>
                }
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <AdminMetricCard
                    label="РК"
                    value={format.count(stats.campaigns)}
                    hint={
                        stats.lastPublishAt
                            ? `В работе ${stats.activeCampaigns}, последний выход ${format.day(stats.lastPublishAt)}`
                            : `В работе ${stats.activeCampaigns}`
                    }
                />
                <AdminMetricCard
                    label="Сумма РК"
                    value={format.rub(stats.total)}
                    hint={`Получено ${format.rub(stats.received)}`}
                />
                <AdminMetricCard
                    label="Долг клиента"
                    value={format.rub(stats.debt)}
                    hint={stats.debt ? "По открытым РК" : "Ничего не должен"}
                    hintTone={stats.debt ? "warning" : "neutral"}
                />
                <AdminMetricCard
                    emphasis
                    label="Маржа"
                    value={format.percent(stats.marginPercent)}
                    hint={`${format.rub(stats.margin)}, если клиент заплатит полностью`}
                />
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <AdminSectionCard title="Реквизиты">
                    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Fact label="Юрлицо">{client.legalName}</Fact>
                        <Fact label="ИНН">{client.taxId}</Fact>
                        <Fact label="Сайт или канал">
                            {client.website && (
                                <a
                                    href={
                                        client.website.startsWith("http")
                                            ? client.website
                                            : `https://${client.website}`
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className={LINK_CLASS}
                                >
                                    {client.website}
                                </a>
                            )}
                        </Fact>
                        <Fact label="Ответственный">
                            {client.manager?.name}
                        </Fact>
                        <div className="sm:col-span-2">
                            <Fact label="Заметки">
                                {client.notes && (
                                    <span className="whitespace-pre-line">
                                        {client.notes}
                                    </span>
                                )}
                            </Fact>
                        </div>
                    </dl>
                </AdminSectionCard>

                <AdminSectionCard title="Контактные лица">
                    {client.contacts.length === 0 ? (
                        <p className="text-[14px] text-muted">
                            Контактов пока нет. Добавьте их через «Изменить».
                        </p>
                    ) : (
                        <ul className="grid gap-3">
                            {client.contacts.map((contact) => (
                                <li
                                    key={contact.id ?? contact.name}
                                    className="rounded-[16px] bg-surface-2/60 p-4"
                                >
                                    <b className="flex items-center gap-2 text-[15px] font-medium text-ink">
                                        {contact.name}
                                        {contact.isPrimary && (
                                            <Star
                                                size={13}
                                                fill="currentColor"
                                                className="text-accent"
                                                aria-label="Основной контакт"
                                            />
                                        )}
                                    </b>
                                    {contact.role && (
                                        <small className="text-xs text-muted">
                                            {contact.role}
                                        </small>
                                    )}
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {contact.telegram && (
                                            <ContactButton
                                                href={telegramUrl(
                                                    contact.telegram,
                                                )}
                                                external
                                                icon={<Send size={15} />}
                                                label="Написать в Telegram"
                                            >
                                                {contact.telegram}
                                            </ContactButton>
                                        )}
                                        {contact.phone && (
                                            <ContactButton
                                                href={`tel:${phoneHref(contact.phone)}`}
                                                icon={<Phone size={15} />}
                                                label="Позвонить"
                                            >
                                                {formatPhone(contact.phone)}
                                            </ContactButton>
                                        )}
                                        {contact.email && (
                                            <ContactButton
                                                href={`mailto:${contact.email}`}
                                                icon={<Mail size={15} />}
                                                label="Написать письмо"
                                            >
                                                {contact.email}
                                            </ContactButton>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </AdminSectionCard>
            </div>

            <AdminSectionCard
                title="РК клиента"
                description="Сумма, сколько пришло и маржа по каждой кампании"
            >
                {client.campaigns.length === 0 ? (
                    <p className="text-[14px] text-muted">
                        РК пока нет. Нажмите «Новая РК» или внесите продажу в
                        разделе РК.
                    </p>
                ) : (
                    <ul className="divide-y divide-line">
                        {client.campaigns.map((deal) => (
                            <li key={deal.id}>
                                <Link
                                    href={`/admin/deals/${deal.id}`}
                                    className="grid grid-cols-1 gap-2 py-3 text-[13px] tabular-nums transition-colors hover:bg-surface-2 sm:grid-cols-[minmax(0,2fr)_140px_1fr_1fr_1fr] sm:items-center sm:gap-4"
                                >
                                    <span className="min-w-0">
                                        <b className="block truncate text-[15px] font-medium text-ink">
                                            {deal.name}
                                        </b>
                                        <small className="text-xs text-muted">
                                            №{deal.id} · размещений:{" "}
                                            {deal.placements.length}
                                        </small>
                                    </span>
                                    <span>
                                        <AdminBadge
                                            tone={DEAL_STAGES[deal.stage].tone}
                                        >
                                            {DEAL_STAGES[deal.stage].label}
                                        </AdminBadge>
                                    </span>
                                    <span className="text-right font-medium text-ink">
                                        {format.rub(deal.total)}
                                    </span>
                                    <span
                                        className={`text-right ${deal.clientDebt ? "text-warning" : "text-muted"}`}
                                    >
                                        {deal.clientDebt
                                            ? `Долг ${format.rub(deal.clientDebt)}`
                                            : `Получено ${format.rub(deal.received)}`}
                                    </span>
                                    <span className="text-right">
                                        <b className="block font-semibold text-ink">
                                            {format.share(
                                                deal.margin,
                                                deal.total,
                                            )}
                                        </b>
                                        <small className="text-xs text-muted">
                                            {format.rub(deal.margin)}
                                        </small>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </AdminSectionCard>

            {editing && (
                <ClientDialog
                    client={client}
                    onClose={() => setEditing(false)}
                />
            )}
        </div>
    );
};
