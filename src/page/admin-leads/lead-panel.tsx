"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
    const router = useRouter();
    const { data: managers = [], isLoading } = useManagers();
    const [status, setStatus] = useState<LeadStatus>(lead.status);
    const [managerId, setManagerId] = useState(lead.managerId);
    const [note, setNote] = useState(lead.note ?? "");

    const save = useCrmAction(crmApi.updateLead, {
        success: "Заявка сохранена",
        onDone: onClose,
    });

    return (
        <AdminModal
            isOpen
            title={lead.name || "Заявка без имени"}
            loading={save.isPending}
            onConfirm={() => save.mutate({ id: lead.id, status, managerId, note })}
            onClose={onClose}
        >
            <p className="text-[13px] text-muted">
                {format.moment(lead.createdAt)} по Москве, источник:{" "}
                {lead.sourceLabel ?? "неизвестен"}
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
                    onChange={(value) => value && setStatus(value as LeadStatus)}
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

            {lead.deal ? (
                <Link
                    href={`/admin/deals/${lead.deal.id}`}
                    className="text-[13px] font-medium text-accent hover:underline"
                >
                    Открыть сделку №{lead.deal.id}
                </Link>
            ) : (
                <AdminButton
                    variant="secondary"
                    onClick={() =>
                        router.push(`/admin/deals/create?lead=${lead.id}`)
                    }
                >
                    Создать сделку из заявки
                </AdminButton>
            )}
        </AdminModal>
    );
};
