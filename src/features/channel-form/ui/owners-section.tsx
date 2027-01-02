"use client";

import { useState } from "react";
import { Pencil, Plus, UserRound, X } from "lucide-react";
import { format, OwnerDialog, type ChannelOwner } from "@/entities/crm";
import {
    AdminButton,
    AdminFormCard,
    AdminIconButton,
    AdminSelect,
} from "@/shared/admin";

/** Кто ведёт канал и на какие юрлица платим. На сайт не попадает */
export const OwnersSection = ({
    channelId,
    owners,
    isLoading,
    value,
    onChange,
}: {
    /** Пусто, пока канал не создан */
    channelId?: number;
    owners: ChannelOwner[];
    isLoading: boolean;
    value: number[];
    onChange: (ids: number[]) => void;
}) => {
    const [dialog, setDialog] = useState<ChannelOwner | "new" | null>(null);
    const selected = value.flatMap(
        (id) => owners.find((owner) => owner.id === id) ?? [],
    );
    const rest = owners.filter((owner) => !value.includes(owner.id));

    return (
        <>
            <AdminFormCard
                title="Админ канала"
                description="Контакты и юрлица для выплат. Видят только сотрудники, на сайт не попадает"
                icon={<UserRound size={19} />}
            >
                <div className="grid gap-4">
                    {selected.length > 0 && (
                        <ul className="grid gap-3 xl:grid-cols-2">
                            {selected.map((owner) => {
                                const contacts = [
                                    owner.telegram,
                                    owner.phone,
                                    owner.email,
                                ].filter(Boolean);
                                // Сколько заплатили именно за этот канал
                                const paid = (entityId: number | null) =>
                                    (owner.payouts ?? [])
                                        .filter(
                                            (item) =>
                                                item.channelId === channelId &&
                                                item.entityId === entityId,
                                        )
                                        .reduce(
                                            (a, item) => a + item.amount,
                                            0,
                                        );
                                const showPaid =
                                    owner.payouts !== null &&
                                    channelId !== undefined;
                                const rows = [
                                    ...owner.entities.map((entity) => ({
                                        id: entity.id,
                                        name: entity.name,
                                        note: entity.taxId
                                            ? `ИНН ${entity.taxId}`
                                            : "ИНН не указан",
                                        paid: paid(entity.id),
                                    })),
                                    ...(showPaid && paid(null) > 0
                                        ? [
                                              {
                                                  id: 0,
                                                  name: "Лично админу",
                                                  note: "Без юрлица",
                                                  paid: paid(null),
                                              },
                                          ]
                                        : []),
                                ];
                                return (
                                    <li
                                        key={owner.id}
                                        className="min-w-0 rounded-[18px] bg-surface-2/60 p-5"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-[16px] font-semibold text-ink">
                                                    {owner.name}
                                                </p>
                                                <p className="mt-0.5 text-[13px] break-words text-muted">
                                                    {contacts.length
                                                        ? contacts.join(" · ")
                                                        : "Контакты не указаны"}
                                                </p>
                                            </div>
                                            <AdminIconButton
                                                label="Изменить админа"
                                                onClick={() => setDialog(owner)}
                                            >
                                                <Pencil size={15} />
                                            </AdminIconButton>
                                            <AdminIconButton
                                                label="Отвязать от канала"
                                                tone="danger"
                                                onClick={() =>
                                                    onChange(
                                                        value.filter(
                                                            (id) =>
                                                                id !== owner.id,
                                                        ),
                                                    )
                                                }
                                            >
                                                <X size={15} />
                                            </AdminIconButton>
                                        </div>
                                        <ul className="mt-3 border-t border-line-soft">
                                            {rows.length === 0 && (
                                                <li className="pt-3 text-[13px] text-muted">
                                                    Юрлиц пока нет
                                                </li>
                                            )}
                                            {rows.map((row) => (
                                                <li
                                                    key={row.id}
                                                    className="flex items-center gap-3 border-b border-line-soft py-2.5 text-[14px] last:border-0 last:pb-0"
                                                >
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate font-medium text-ink">
                                                            {row.name}
                                                        </span>
                                                        <small className="text-xs text-muted">
                                                            {row.note}
                                                        </small>
                                                    </span>
                                                    {showPaid && (
                                                        <span className="text-right text-[13px] tabular-nums">
                                                            <b className="block font-semibold text-ink">
                                                                {format.rub(
                                                                    row.paid,
                                                                )}
                                                            </b>
                                                            <small className="text-xs text-muted">
                                                                за этот канал
                                                            </small>
                                                        </span>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                        {(rest.length > 0 || isLoading) && (
                            <div className="w-full sm:w-[360px]">
                                <AdminSelect
                                    placeholder="Выбрать из добавленных"
                                    isSearchable
                                    isLoading={isLoading}
                                    value={null}
                                    options={rest.map((owner) => ({
                                        value: owner.id,
                                        label: owner.name,
                                        description:
                                            owner.entities
                                                .map((entity) => entity.name)
                                                .join(", ") || undefined,
                                        keywords: [
                                            owner.telegram,
                                            owner.phone,
                                            ...owner.entities.flatMap(
                                                (entity) => [
                                                    entity.name,
                                                    entity.taxId,
                                                ],
                                            ),
                                            ...owner.channels.map(
                                                (channel) => channel.name,
                                            ),
                                        ]
                                            .filter(Boolean)
                                            .join(" "),
                                    }))}
                                    onChange={(id) =>
                                        id !== null &&
                                        onChange([...value, Number(id)])
                                    }
                                />
                            </div>
                        )}
                        <AdminButton
                            type="button"
                            variant="secondary"
                            onClick={() => setDialog("new")}
                        >
                            <Plus size={16} /> Новый админ
                        </AdminButton>
                    </div>
                </div>
            </AdminFormCard>
            {dialog && (
                <OwnerDialog
                    owner={dialog === "new" ? undefined : dialog}
                    onClose={() => setDialog(null)}
                    onSaved={(saved) =>
                        dialog === "new" && onChange([...value, saved.id])
                    }
                />
            )}
        </>
    );
};
