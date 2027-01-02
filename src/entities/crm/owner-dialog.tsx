"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
    AdminButton,
    AdminField,
    AdminIconButton,
    AdminInput,
    AdminModal,
    AdminTextarea,
} from "@/shared/admin";
import { getErrorMessage } from "@/shared/utils";
import { crmApi, useCrmAction } from "./api";
import type { ChannelOwner } from "./types";

interface EntityDraft {
    key: string;
    id?: number;
    name: string;
    taxId: string;
    details: string;
}

const emptyEntity = (): EntityDraft => ({
    key: crypto.randomUUID(),
    name: "",
    taxId: "",
    details: "",
});

/** В ИНН 10 цифр у компании и 12 у ИП; у иностранцев бывает иначе, поэтому не запрещаем */
const taxIdHint = (taxId: string) =>
    taxId && !/^(\d{10}|\d{12})$/.test(taxId)
        ? "Обычно в ИНН 10 цифр у компании и 12 у ИП"
        : undefined;

/** Админ канала: контакты и юрлица, на которые ему платим */
export const OwnerDialog = ({
    owner,
    onClose,
    onSaved,
}: {
    owner?: ChannelOwner;
    onClose: () => void;
    onSaved?: (owner: ChannelOwner) => void;
}) => {
    const [name, setName] = useState(owner?.name ?? "");
    const [telegram, setTelegram] = useState(owner?.telegram ?? "");
    const [phone, setPhone] = useState(owner?.phone ?? "");
    const [email, setEmail] = useState(owner?.email ?? "");
    const [notes, setNotes] = useState(owner?.notes ?? "");
    const [entities, setEntities] = useState<EntityDraft[]>(
        owner
            ? owner.entities.map((item) => ({
                  key: String(item.id),
                  id: item.id,
                  name: item.name,
                  taxId: item.taxId ?? "",
                  details: item.details ?? "",
              }))
            : [emptyEntity()],
    );
    const [formError, setFormError] = useState<string | null>(null);

    const save = useCrmAction(crmApi.saveChannelOwner, {
        success: owner ? "Админ сохранён" : "Админ добавлен",
        silentError: true,
        onDone: (saved) => {
            onSaved?.(saved);
            onClose();
        },
    });

    const patch = (key: string, value: Partial<EntityDraft>) =>
        setEntities((current) =>
            current.map((item) =>
                item.key === key ? { ...item, ...value } : item,
            ),
        );

    const submit = () => {
        if (!name.trim()) return setFormError("Укажите имя админа");
        const filled = entities.filter(
            (item) =>
                item.name.trim() || item.taxId.trim() || item.details.trim(),
        );
        if (filled.some((item) => !item.name.trim())) {
            return setFormError("У каждого юрлица должно быть название");
        }
        setFormError(null);
        save.mutate({
            id: owner?.id,
            name: name.trim(),
            telegram: telegram.trim(),
            phone: phone.trim(),
            email: email.trim(),
            notes: notes.trim(),
            entities: filled.map((item) => ({
                id: item.id,
                name: item.name.trim(),
                taxId: item.taxId.trim(),
                details: item.details.trim(),
            })),
        });
    };

    return (
        <AdminModal
            isOpen
            size="wide"
            title={owner ? owner.name : "Новый админ канала"}
            error={formError ?? getErrorMessage(save.error)}
            loading={save.isPending}
            confirmText={owner ? "Сохранить" : "Добавить"}
            onConfirm={submit}
            onClose={onClose}
        >
            <div className="grid gap-4 md:grid-cols-2">
                <AdminField label="Имя">
                    <AdminInput
                        autoFocus={!owner}
                        placeholder="Иван Иванов"
                        maxLength={200}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                    />
                </AdminField>
                <AdminField label="Telegram">
                    <AdminInput
                        placeholder="@ник"
                        maxLength={200}
                        value={telegram}
                        onChange={(event) => setTelegram(event.target.value)}
                    />
                </AdminField>
                <AdminField label="Телефон">
                    <AdminInput
                        inputMode="tel"
                        placeholder="+7"
                        maxLength={50}
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                    />
                </AdminField>
                <AdminField label="Почта">
                    <AdminInput
                        type="email"
                        placeholder="mail@example.ru"
                        maxLength={200}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                    />
                </AdminField>
            </div>

            <AdminField
                label="Юрлица"
                as="div"
                hint="Если платите на разные компании, добавьте все: при выплате выберете нужную"
            >
                <ul className="grid gap-3">
                    {entities.map((item) => (
                        <li
                            key={item.key}
                            className="grid items-start gap-3 rounded-[16px] bg-surface-2/60 p-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto]"
                        >
                            <AdminInput
                                aria-label="Название юрлица"
                                placeholder="ИП Иванов И. И. или ООО «Медиа»"
                                maxLength={300}
                                value={item.name}
                                onChange={(event) =>
                                    patch(item.key, {
                                        name: event.target.value,
                                    })
                                }
                            />
                            <div>
                                <AdminInput
                                    aria-label="ИНН"
                                    placeholder="ИНН"
                                    inputMode="numeric"
                                    maxLength={20}
                                    value={item.taxId}
                                    onChange={(event) =>
                                        patch(item.key, {
                                            taxId: event.target.value.replace(
                                                /\s/g,
                                                "",
                                            ),
                                        })
                                    }
                                />
                                {taxIdHint(item.taxId) && (
                                    <p className="mt-1.5 text-xs text-warning">
                                        {taxIdHint(item.taxId)}
                                    </p>
                                )}
                            </div>
                            <AdminIconButton
                                label="Убрать юрлицо"
                                tone="danger"
                                className="mt-2"
                                onClick={() =>
                                    setEntities((current) =>
                                        current.filter(
                                            (other) => other.key !== item.key,
                                        ),
                                    )
                                }
                            >
                                <Trash2 size={15} />
                            </AdminIconButton>
                            <div className="md:col-span-3">
                                <AdminTextarea
                                    aria-label="Реквизиты"
                                    rows={2}
                                    placeholder="Реквизиты для оплаты: счёт, банк, БИК (необязательно)"
                                    maxLength={2000}
                                    value={item.details}
                                    onChange={(event) =>
                                        patch(item.key, {
                                            details: event.target.value,
                                        })
                                    }
                                />
                            </div>
                        </li>
                    ))}
                </ul>
                <div>
                    <AdminButton
                        variant="secondary"
                        onClick={() =>
                            setEntities((current) => [
                                ...current,
                                emptyEntity(),
                            ])
                        }
                    >
                        <Plus size={16} /> Юрлицо
                    </AdminButton>
                </div>
            </AdminField>

            <AdminField label="Заметки">
                <AdminTextarea
                    rows={2}
                    maxLength={5000}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                />
            </AdminField>
        </AdminModal>
    );
};
