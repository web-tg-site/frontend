"use client";

import Link from "next/link";
import { ArrowRight, Building2, UserPlus } from "lucide-react";
import { ClientDialog } from "@/page/admin-clients/client-dialog";
import { useState } from "react";
import {
    crmApi,
    format,
    LEAD_STATUSES,
    useCrmAction,
    useManagers,
    type Lead,
    type LeadStatus,
} from "@/entities/crm";
import {
    AdminButton,
    AdminField,
    AdminModal,
    AdminSelect,
    AdminTextarea,
} from "@/shared/admin";

const STATUS_OPTIONS = Object.entries(LEAD_STATUSES).map(
    ([value, { label }]) => ({ value, label }),
);

const telegramLink = (value: string) => {
    const login = value
        .trim()
        .replace(/^(https?:\/\/)?t\.me\//i, "")
        .replace(/^@/, "");
    return /^\w{4,32}$/.test(login) ? `https://t.me/${login}` : null;
};

const Contact = ({
    label,
    value,
    href,
}: {
    label: string;
    value: string;
    href: string | null;
}) => (
    <div className="rounded-xl bg-surface-2 px-4 py-3">
        <p className="text-xs text-muted">{label}</p>
        {href ? (
            <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="text-[15px] font-medium text-accent hover:underline"
            >
                {value}
            </a>
        ) : (
            <p className="text-[15px] font-medium">{value}</p>
        )}
    </div>
);

export const LeadPanel = ({
    lead,
    onClose,
}: {
    lead: Lead;
    onClose: () => void;
}) => {
    const { data: managers = [], isLoading } = useManagers();
    const [status, setStatus] = useState<LeadStatus>(lead.status);
    const [managerId, setManagerId] = useState(lead.managerId);
    const [note, setNote] = useState(lead.note ?? "");

    const [clientOpen, setClientOpen] = useState(false);
    const link = useCrmAction(crmApi.updateLead);

    const save = useCrmAction(crmApi.updateLead, {
        success: "Заявка сохранена",
        onDone: onClose,
    });

    return (
        <AdminModal
            isOpen
            title={lead.name || "Заявка без имени"}
            loading={save.isPending}
            onConfirm={() =>
                save.mutate({ id: lead.id, status, managerId, note })
            }
            onClose={onClose}
        >
            <p className="text-[13px] text-muted">
                {format.moment(lead.createdAt)} по Москве
            </p>
            {!lead.mailSent && (
                <p className="rounded-xl bg-warning-soft px-4 py-3 text-[13px] text-warning">
                    Письмо об этой заявке на почту не ушло, она видна только
                    здесь.
                </p>
            )}

            <div className="grid gap-2 sm:grid-cols-2">
                <Contact
                    label="Телефон"
                    value={lead.phone}
                    href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                />
                <Contact
                    label="Telegram"
                    value={lead.telegram}
                    href={telegramLink(lead.telegram)}
                />
            </div>
            {lead.comment && (
                <p className="rounded-xl bg-surface-2 px-4 py-3 text-[15px] whitespace-pre-wrap">
                    {lead.comment}
                </p>
            )}

            <AdminField label="Статус" as="div">
                <AdminSelect
                    value={status}
                    options={STATUS_OPTIONS}
                    onChange={(value) =>
                        value && setStatus(value as LeadStatus)
                    }
                />
            </AdminField>
            <AdminField label="Менеджер" as="div">
                <AdminSelect
                    value={managerId}
                    placeholder="Не назначен"
                    isLoading={isLoading}
                    options={managers.map(({ id, name }) => ({
                        value: id,
                        label: name,
                    }))}
                    onChange={(value) =>
                        setManagerId(value === null ? null : Number(value))
                    }
                />
            </AdminField>
            <AdminField label="Заметка для команды">
                <AdminTextarea
                    rows={4}
                    maxLength={2000}
                    placeholder="О чём договорились, когда перезвонить"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                />
            </AdminField>

            {lead.client ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 px-4 py-3">
                    <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-card text-ink">
                            <Building2 size={17} />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-xs text-muted">
                                Клиент
                            </span>
                            <b className="block truncate text-[15px] font-medium">
                                {lead.client.name}
                            </b>
                        </span>
                    </span>
                    <Link
                        href={`/admin/clients/${lead.client.id}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-semibold text-on-ink transition hover:opacity-85"
                    >
                        Открыть клиента
                        <ArrowRight size={15} />
                    </Link>
                </div>
            ) : (
                <AdminButton
                    variant="secondary"
                    onClick={() => setClientOpen(true)}
                >
                    <UserPlus size={16} />
                    Создать клиента из заявки
                </AdminButton>
            )}
            {lead.deal && (
                <Link
                    href={`/admin/deals/${lead.deal.id}`}
                    className="text-[13px] font-medium text-accent hover:underline"
                >
                    Открыть РК №{lead.deal.id}
                </Link>
            )}

            {clientOpen && (
                <ClientDialog
                    defaultName={lead.name ?? ""}
                    defaultContact={{
                        name: lead.name || "Контакт из заявки",
                        phone: lead.phone,
                        telegram: lead.telegram,
                    }}
                    defaultNotes={
                        lead.comment ? `Из заявки: ${lead.comment}` : ""
                    }
                    onClose={() => setClientOpen(false)}
                    onSaved={(client) =>
                        link.mutate({ id: lead.id, clientId: client.id })
                    }
                />
            )}
        </AdminModal>
    );
};
