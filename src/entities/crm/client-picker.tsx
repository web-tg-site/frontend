"use client";

import { AdminAvatar, AdminSelect } from "@/shared/admin";
import { useClients } from "./api";

export interface ClientChoice {
    clientId: number | null;
    name: string;
}

/** Выбор клиента только из базы: РК всегда привязана к карточке клиента */
export const ClientPicker = ({
    value,
    onChange,
    error,
}: {
    value: ClientChoice;
    onChange: (value: ClientChoice) => void;
    error?: string;
}) => {
    const { data: clients = [], isLoading } = useClients();

    return (
        <AdminSelect
            isSearchable
            isLoading={isLoading}
            placeholder="Название, юрлицо или ИНН"
            value={value.clientId}
            options={clients.map((client) => ({
                value: client.id,
                label: client.name,
                description:
                    [client.legalName, client.taxId && `ИНН ${client.taxId}`]
                        .filter(Boolean)
                        .join(" · ") || undefined,
                icon: (
                    <AdminAvatar
                        photoUrl={client.avatar}
                        name={client.name}
                        size={30}
                        letters={1}
                    />
                ),
                keywords:
                    `${client.name} ${client.legalName ?? ""} ${client.taxId ?? ""}`.toLowerCase(),
            }))}
            onChange={(picked) => {
                const client = clients.find((item) => item.id === picked);
                onChange({
                    clientId: picked === null ? null : Number(picked),
                    name: client?.name ?? "",
                });
            }}
            error={error}
        />
    );
};
