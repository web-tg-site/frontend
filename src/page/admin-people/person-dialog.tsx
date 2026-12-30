"use client";

import { useState } from "react";
import {
    ACCESS_SECTIONS,
    ROLE_OPTIONS,
    ROLES,
    staffApi,
    SUPERADMIN,
    useStaffAction,
} from "@/entities/staff";
import { BonusField } from "./bonus-field";
import {
    AdminCheckbox,
    AdminField,
    AdminInput,
    AdminModal,
    AdminPhotoField,
    AdminSelect,
    type AdminPhotoValue,
} from "@/shared/admin";
import { MIN_PASSWORD } from "@/shared/config/password";
import { resizePhoto } from "@/shared/lib/resize-photo";
import type { AdminAccess, AdminResponse, AdminRole } from "@/shared/types";
import { getErrorMessage } from "@/shared/utils";

interface PersonDialogProps {
    /** Кого правим; без него — новый сотрудник. */
    person?: AdminResponse;
    /** Это моя карточка: роль, почта и пароль здесь не меняются. */
    isSelf?: boolean;
    onClose: () => void;
}

export const PersonDialog = ({
    person,
    isSelf = false,
    onClose,
}: PersonDialogProps) => {
    const [name, setName] = useState(person?.name ?? "");
    const [email, setEmail] = useState(person?.email ?? "");
    const [password, setPassword] = useState("");
    const [type, setType] = useState<AdminRole>(person?.type ?? "moderator");
    const [access, setAccess] = useState<AdminAccess[]>(
        person?.access ?? ROLES.moderator.access,
    );
    const [photo, setPhoto] = useState<AdminPhotoValue>(undefined);
    const [formError, setFormError] = useState<string | null>(null);

    const save = useStaffAction(staffApi.savePerson, {
        success: person
            ? "Изменения сохранены"
            : "Сотрудник добавлен, приглашение отправлено",
        onDone: onClose,
    });

    const changeRole = (next: AdminRole) => {
        setType(next);
        setAccess(ROLES[next].access);
    };

    const toggle = (section: AdminAccess, checked: boolean) =>
        setAccess((current) => {
            // «Все РК» и оплаты не на ИП не работают без самих РК
            if (
                (section === "all_deals" || section === "offbook_money") &&
                checked
            ) {
                return [
                    ...new Set<AdminAccess>([...current, "deals", section]),
                ];
            }
            if (section === "deals" && !checked) {
                return current.filter(
                    (item) =>
                        item !== "deals" &&
                        item !== "all_deals" &&
                        item !== "offbook_money",
                );
            }
            return checked
                ? [...current, section]
                : current.filter((item) => item !== section);
        });

    const submit = async () => {
        if (name.trim().length < 2) {
            return setFormError("Имя: минимум 2 символа");
        }
        if (password && password.length < MIN_PASSWORD) {
            return setFormError(`Пароль: минимум ${MIN_PASSWORD} символов`);
        }
        setFormError(null);
        try {
            const data = {
                id: person?.id,
                name: name.trim(),
                photo: photo instanceof File ? await resizePhoto(photo) : photo,
            };
            save.mutate(
                isSelf
                    ? data
                    : {
                          ...data,
                          email: email.trim(),
                          type,
                          access,
                          password: password || undefined,
                      },
            );
        } catch (error) {
            setFormError(getErrorMessage(error));
        }
    };

    return (
        <AdminModal
            isOpen
            title={person ? person.name : "Новый сотрудник"}
            error={formError ?? getErrorMessage(save.error)}
            loading={save.isPending}
            confirmText={person ? "Сохранить" : "Добавить"}
            onConfirm={submit}
            onClose={onClose}
        >
            <form
                className="grid gap-5"
                autoComplete="off"
                onSubmit={(event) => {
                    event.preventDefault();
                    void submit();
                }}
            >
                <AdminPhotoField
                    currentUrl={person?.photo}
                    value={photo}
                    onChange={setPhoto}
                    name={name}
                    email={email}
                />
                <AdminField label="Имя">
                    <AdminInput
                        placeholder="Анна Смирнова"
                        maxLength={100}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                    />
                </AdminField>

                {isSelf ? (
                    <p className="text-[13px] text-muted">
                        Свою почту и пароль меняйте в «Мой аккаунт». Свою роль
                        изменить нельзя, это может сделать другой суперадмин.
                    </p>
                ) : (
                    <>
                        <AdminField
                            label="Почта для входа"
                            hint="На неё приходит код, поэтому ящик должен быть рабочим."
                        >
                            <AdminInput
                                type="email"
                                autoComplete="off"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                            />
                        </AdminField>
                        <AdminField
                            label={person ? "Новый пароль" : "Пароль"}
                            hint={
                                person
                                    ? "Оставьте пустым, чтобы не менять."
                                    : "Можно не заполнять: человеку придёт приглашение, и он придумает пароль сам."
                            }
                        >
                            <AdminInput
                                type="password"
                                autoComplete="new-password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                            />
                        </AdminField>
                        <AdminField
                            as="div"
                            label="Роль"
                            hint={ROLES[type].hint}
                        >
                            <AdminSelect
                                options={ROLE_OPTIONS}
                                value={type}
                                onChange={(value) =>
                                    value && changeRole(value as AdminRole)
                                }
                            />
                        </AdminField>
                        {type !== SUPERADMIN && (
                            <AdminField as="div" label="Что открыто">
                                <div className="grid gap-3 rounded-[16px] bg-surface-2/60 p-4">
                                    {ACCESS_SECTIONS.map(({ value, label }) => (
                                        <AdminCheckbox
                                            key={value}
                                            label={label}
                                            checked={access.includes(value)}
                                            onChange={(checked) =>
                                                toggle(value, checked)
                                            }
                                        />
                                    ))}
                                </div>
                            </AdminField>
                        )}
                    </>
                )}
                <button type="submit" hidden />
            </form>
            {person && <BonusField personId={person.id} />}
        </AdminModal>
    );
};
