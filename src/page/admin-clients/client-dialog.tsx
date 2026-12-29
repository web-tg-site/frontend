"use client";

import { useState } from "react";
import { Plus, Star, Trash2 } from "lucide-react";
import {
    crmApi,
    useCrmAction,
    useManagers,
    type ClientDetail,
} from "@/entities/crm";
import {
    AdminButton,
    AdminField,
    AdminIconButton,
    AdminInput,
    AdminModal,
    AdminPhotoField,
    AdminSelect,
    AdminTextarea,
    type AdminPhotoValue,
} from "@/shared/admin";
import { resizePhoto } from "@/shared/lib/resize-photo";
import { getErrorMessage } from "@/shared/utils";

interface ContactDraft {
    key: string;
    name: string;
    role: string;
    phone: string;
    email: string;
    telegram: string;
    isPrimary: boolean;
}

const emptyContact = (isPrimary = false): ContactDraft => ({
    key: crypto.randomUUID(),
    name: "",
    role: "",
    phone: "",
    email: "",
    telegram: "",
    isPrimary,
});

/** Карточка клиента: создание и правка в одном окне, как в OVEL CRM */
export const ClientDialog = ({
    client,
    defaultName = "",
    defaultContact,
    defaultNotes = "",
    onClose,
    onSaved,
}: {
    client?: ClientDetail;
    /** Имя для нового клиента, например из заявки */
    defaultName?: string;
    /** Контакт для нового клиента, например человек из заявки */
    defaultContact?: { name: string; phone: string; telegram: string };
    defaultNotes?: string;
    onClose: () => void;
    onSaved?: (client: ClientDetail) => void;
}) => {
    const managers = useManagers();
    const [name, setName] = useState(client?.name ?? defaultName);
    const [legalName, setLegalName] = useState(client?.legalName ?? "");
    const [taxId, setTaxId] = useState(client?.taxId ?? "");
    const [activity, setActivity] = useState(client?.activity ?? "");
    const [website, setWebsite] = useState(client?.website ?? "");
    const [notes, setNotes] = useState(client?.notes ?? defaultNotes);
    const [managerId, setManagerId] = useState<number | null>(
        client ? client.managerId : null,
    );
    const [avatar, setAvatar] = useState<AdminPhotoValue>(undefined);
    const [contacts, setContacts] = useState<ContactDraft[]>(
        client?.contacts.length
            ? client.contacts.map((item) => ({
                  key: String(item.id ?? crypto.randomUUID()),
                  name: item.name,
                  role: item.role ?? "",
                  phone: item.phone ?? "",
                  email: item.email ?? "",
                  telegram: item.telegram ?? "",
                  isPrimary: item.isPrimary,
              }))
            : defaultContact
              ? [{ ...emptyContact(true), ...defaultContact }]
              : [],
    );
    const [formError, setFormError] = useState<string | null>(null);

    const save = useCrmAction(crmApi.saveClient, {
        success: client ? "Клиент сохранён" : "Клиент добавлен",
        silentError: true,
        onDone: (saved) => {
            onSaved?.(saved);
            onClose();
        },
    });

    const patchContact = (key: string, value: Partial<ContactDraft>) =>
        setContacts((current) =>
            current.map((item) =>
                item.key === key
                    ? { ...item, ...value }
                    : value.isPrimary
                      ? { ...item, isPrimary: false }
                      : item,
            ),
        );

    const submit = async () => {
        if (!name.trim()) return setFormError("Укажите название клиента");
        const filled = contacts.filter(
            (item) =>
                item.name.trim() ||
                item.phone.trim() ||
                item.email.trim() ||
                item.telegram.trim(),
        );
        if (filled.some((item) => !item.name.trim())) {
            return setFormError("У каждого контакта должно быть имя");
        }
        setFormError(null);
        try {
            save.mutate({
                id: client?.id,
                name: name.trim(),
                legalName: legalName.trim(),
                taxId: taxId.trim(),
                activity: activity.trim(),
                website: website.trim(),
                notes: notes.trim(),
                managerId,
                ...(avatar !== undefined && {
                    avatar:
                        avatar instanceof File
                            ? await resizePhoto(avatar)
                            : null,
                }),
                contacts: filled.map((item) => ({
                    name: item.name.trim(),
                    role: item.role.trim(),
                    phone: item.phone.trim(),
                    email: item.email.trim(),
                    telegram: item.telegram.trim(),
                    isPrimary: item.isPrimary,
                })),
            });
        } catch (error) {
            setFormError(getErrorMessage(error));
        }
    };

    return (
        <AdminModal
            isOpen
            size="wide"
            title={client ? client.name : "Новый клиент"}
            error={formError ?? getErrorMessage(save.error)}
            loading={save.isPending}
            confirmText={client ? "Сохранить" : "Добавить"}
            onConfirm={() => void submit()}
            onClose={onClose}
        >
            <AdminPhotoField
                currentUrl={client?.avatar}
                value={avatar}
                onChange={setAvatar}
                name={name}
            />
            <div className="grid gap-4 md:grid-cols-2">
                <AdminField label="Название">
                    <AdminInput
                        autoFocus={!client}
                        placeholder="Медийка"
                        maxLength={200}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                    />
                </AdminField>
                <AdminField label="Юрлицо">
                    <AdminInput
                        placeholder="ООО «Медиа» или ИП Иванов И. И."
                        maxLength={300}
                        value={legalName}
                        onChange={(event) => setLegalName(event.target.value)}
                    />
                </AdminField>
                <AdminField label="ИНН">
                    <AdminInput
                        inputMode="numeric"
                        maxLength={20}
                        value={taxId}
                        onChange={(event) => setTaxId(event.target.value)}
                    />
                </AdminField>
                <AdminField label="Сайт или канал">
                    <AdminInput
                        placeholder="https://"
                        maxLength={300}
                        value={website}
                        onChange={(event) => setWebsite(event.target.value)}
                    />
                </AdminField>
                <AdminField label="Чем занимается" className="md:col-span-2">
                    <AdminInput
                        placeholder="Банк, ритейл, застройщик..."
                        maxLength={1000}
                        value={activity}
                        onChange={(event) => setActivity(event.target.value)}
                    />
                </AdminField>
                <AdminField label="Ответственный" as="div">
                    <AdminSelect
                        placeholder="Не назначен"
                        isLoading={managers.isLoading}
                        value={managerId}
                        options={(managers.data ?? []).map((item) => ({
                            value: item.id,
                            label: item.name,
                        }))}
                        onChange={(value) =>
                            setManagerId(value === null ? null : Number(value))
                        }
                    />
                </AdminField>
            </div>

            <AdminField label="Контактные лица" as="div">
                <ul className="grid gap-3">
                    {contacts.map((item) => (
                        <li
                            key={item.key}
                            className="grid gap-3 rounded-[16px] bg-surface-2/60 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                        >
                            <AdminInput
                                placeholder="Имя"
                                maxLength={200}
                                value={item.name}
                                onChange={(event) =>
                                    patchContact(item.key, {
                                        name: event.target.value,
                                    })
                                }
                            />
                            <AdminInput
                                placeholder="Должность или роль"
                                maxLength={200}
                                value={item.role}
                                onChange={(event) =>
                                    patchContact(item.key, {
                                        role: event.target.value,
                                    })
                                }
                            />
                            <div className="flex items-center gap-1">
                                <AdminIconButton
                                    label={
                                        item.isPrimary
                                            ? "Основной контакт. Нажмите, чтобы снять"
                                            : "Сделать основным"
                                    }
                                    aria-pressed={item.isPrimary}
                                    className={
                                        item.isPrimary
                                            ? "bg-accent! text-white! hover:bg-accent! hover:opacity-90"
                                            : undefined
                                    }
                                    onClick={() =>
                                        patchContact(item.key, {
                                            isPrimary: !item.isPrimary,
                                        })
                                    }
                                >
                                    <Star
                                        size={15}
                                        fill={
                                            item.isPrimary
                                                ? "currentColor"
                                                : "none"
                                        }
                                    />
                                </AdminIconButton>
                                <AdminIconButton
                                    label="Убрать контакт"
                                    tone="danger"
                                    onClick={() =>
                                        setContacts((current) =>
                                            current.filter(
                                                (other) =>
                                                    other.key !== item.key,
                                            ),
                                        )
                                    }
                                >
                                    <Trash2 size={15} />
                                </AdminIconButton>
                            </div>
                            <AdminInput
                                placeholder="Telegram: @ник"
                                maxLength={200}
                                value={item.telegram}
                                onChange={(event) =>
                                    patchContact(item.key, {
                                        telegram: event.target.value,
                                    })
                                }
                            />
                            <AdminInput
                                placeholder="Телефон"
                                inputMode="tel"
                                maxLength={50}
                                value={item.phone}
                                onChange={(event) =>
                                    patchContact(item.key, {
                                        phone: event.target.value,
                                    })
                                }
                            />
                            <AdminInput
                                className="md:col-span-2"
                                placeholder="Почта"
                                type="email"
                                maxLength={200}
                                value={item.email}
                                onChange={(event) =>
                                    patchContact(item.key, {
                                        email: event.target.value,
                                    })
                                }
                            />
                        </li>
                    ))}
                </ul>
                <div>
                    <AdminButton
                        variant="secondary"
                        onClick={() =>
                            setContacts((current) => [
                                ...current,
                                emptyContact(current.length === 0),
                            ])
                        }
                    >
                        <Plus size={16} /> Контакт
                    </AdminButton>
                </div>
            </AdminField>

            <AdminField label="Заметки">
                <AdminTextarea
                    rows={3}
                    maxLength={5000}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};
