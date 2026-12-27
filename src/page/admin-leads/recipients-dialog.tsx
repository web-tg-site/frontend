"use client";

import { useState } from "react";
import {
    useLeadRecipients,
    useSaveLeadRecipients,
    type LeadRecipients,
} from "@/entities/crm";
import {
    AdminAvatar,
    AdminCheckbox,
    AdminLoading,
    AdminModal,
} from "@/shared/admin";
import { cn, getErrorMessage } from "@/shared/utils";

const TITLE = "Кому приходят заявки";

interface DialogProps {
    onClose: () => void;
}

const Form = ({ data, onClose }: DialogProps & { data: LeadRecipients }) => {
    const [selected, setSelected] = useState(
        data.people.filter((person) => person.selected).map(({ id }) => id),
    );
    const save = useSaveLeadRecipients(onClose);

    const toggle = (id: number, checked: boolean) =>
        setSelected((current) =>
            checked
                ? [...current, id]
                : current.filter((personId) => personId !== id),
        );

    return (
        <AdminModal
            isOpen
            title={TITLE}
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={() => save.mutate(selected)}
            onClose={onClose}
        >
            <p className="mb-4 text-[13px] text-muted">
                Отмеченным людям придёт письмо о каждой новой заявке с сайта, на
                почту, с которой они входят.
            </p>
            <ul className="grid gap-2">
                {data.people.map((person) => (
                    <li key={person.id}>
                        <label
                            className={cn(
                                "flex items-center gap-3 rounded-[16px] bg-surface-2 px-4 py-3 transition-colors",
                                person.canReceive
                                    ? "cursor-pointer hover:bg-surface-3"
                                    : "cursor-not-allowed opacity-55",
                            )}
                        >
                            <AdminAvatar
                                photoUrl={person.photo}
                                name={person.name}
                                size={36}
                                className="bg-card"
                            />
                            <span className="min-w-0 flex-1">
                                <b className="block truncate text-sm font-medium">
                                    {person.name}
                                </b>
                                <small className="block truncate text-xs text-muted">
                                    {person.canReceive
                                        ? person.email
                                        : "Нет доступа к заявкам"}
                                </small>
                            </span>
                            <AdminCheckbox
                                as="span"
                                aria-label={person.name}
                                checked={selected.includes(person.id)}
                                disabled={!person.canReceive}
                                onChange={(checked) =>
                                    toggle(person.id, checked)
                                }
                            />
                        </label>
                    </li>
                ))}
            </ul>
            {selected.length === 0 && (
                <p className="mt-4 rounded-[16px] bg-warning-soft px-4 py-3 text-[13px] text-warning">
                    {data.fallbackEmail
                        ? `Никто не выбран: письма идут на общую почту ${data.fallbackEmail}.`
                        : "Никто не выбран: письма о заявках никому не придут. Сами заявки останутся в админке."}
                </p>
            )}
        </AdminModal>
    );
};

/** Суперадмин отмечает, кому из команды приходят письма о заявках. */
export const RecipientsDialog = ({ onClose }: DialogProps) => {
    const { data, error } = useLeadRecipients();

    if (data) return <Form data={data} onClose={onClose} />;
    return (
        <AdminModal
            isOpen
            title={TITLE}
            error={getErrorMessage(error)}
            showConfirmButton={false}
            onConfirm={onClose}
            onClose={onClose}
        >
            {!error && <AdminLoading title="Загружаем список..." />}
        </AdminModal>
    );
};
