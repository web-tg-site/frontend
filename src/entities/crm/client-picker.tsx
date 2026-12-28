"use client";

import { useState } from "react";
import { AdminInput, AdminSelect } from "@/shared/admin";
import { useClients } from "./api";

const NEW_CLIENT = "new";

export interface ClientChoice {
    /** Карточка клиента; null — новый клиент по имени */
    clientId: number | null;
    name: string;
}

/**
 * Выбор клиента из карточек. Нового можно вписать одним именем, например «N»:
 * карточка создастся сама, юрлицо и контакты добавите потом.
 */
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
    const [typing, setTyping] = useState(
        value.clientId === null && value.name !== "",
    );
    const typed = value.name.trim().toLowerCase();
    const twin =
        typing && typed
            ? clients.find((client) => client.name.toLowerCase() === typed)
            : undefined;

    return (
        <div className="flex flex-col gap-2">
            <AdminSelect
                isSearchable
                isLoading={isLoading}
                placeholder="Выберите клиента"
                value={typing ? NEW_CLIENT : value.clientId}
                options={[
                    { value: NEW_CLIENT, label: "Новый клиент, впишу имя" },
                    ...clients.map((client) => ({
                        value: client.id,
                        label: client.legalName
                            ? `${client.name} · ${client.legalName}`
                            : client.name,
                        keywords: `${client.name} ${client.legalName ?? ""} ${client.taxId ?? ""}`,
                    })),
                ]}
                onChange={(picked) => {
                    if (picked === NEW_CLIENT || picked === null) {
                        setTyping(picked === NEW_CLIENT);
                        onChange({ clientId: null, name: "" });
                        return;
                    }
                    const client = clients.find((item) => item.id === picked);
                    setTyping(false);
                    onChange({
                        clientId: Number(picked),
                        name: client?.name ?? "",
                    });
                }}
                error={!typing ? error : undefined}
            />
            {typing && (
                <AdminInput
                    autoFocus
                    placeholder="Название, ник или N, если нет ссылки"
                    maxLength={200}
                    value={value.name}
                    onChange={(event) =>
                        onChange({ clientId: null, name: event.target.value })
                    }
                    error={
                        error ??
                        (twin
                            ? `«${twin.name}» уже есть: продажа попадёт к нему`
                            : undefined)
                    }
                />
            )}
        </div>
    );
};
