"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
    crmApi,
    format,
    OwnerDialog,
    useChannelOwners,
    useCrmAction,
    type Placement,
} from "@/entities/crm";
import {
    AdminButton,
    AdminDatePicker,
    AdminField,
    AdminModal,
    AdminSelect,
} from "@/shared/admin";
import { todayMskIso } from "@/shared/lib/report-period";
import { getErrorMessage } from "@/shared/utils";

const keyOf = (ownerId: number, entityId?: number | null) =>
    `${ownerId}:${entityId ?? 0}`;

/** Выплата админу: когда и на какое юрлицо */
export const PayoutModal = ({
    dealId,
    placement,
    onClose,
}: {
    dealId: number;
    placement: Placement;
    onClose: () => void;
}) => {
    const { data: owners = [], isLoading } = useChannelOwners();
    const [paidAt, setPaidAt] = useState(placement.paidAt ?? todayMskIso());
    const [picked, setPicked] = useState<string | null>(
        placement.payee
            ? keyOf(placement.payee.owner.id, placement.payee.entity?.id)
            : null,
    );
    const [isCreating, setIsCreating] = useState(false);
    const save = useCrmAction(crmApi.setPayout, {
        success: "Выплата записана",
        silentError: true,
        onDone: onClose,
    });

    const runs = (owner: (typeof owners)[number]) =>
        owner.channels.some((channel) => channel.id === placement.channelId);
    // Сначала админы этого канала, остальные ниже: их находит поиск
    const options = [...owners]
        .sort((a, b) => Number(runs(b)) - Number(runs(a)))
        .flatMap((owner) => {
            const other =
                !placement.channelId || runs(owner) ? "" : " · другой канал";
            const keywords = [owner.name, owner.telegram, owner.phone]
                .filter(Boolean)
                .join(" ");
            const entities = owner.entities.map((entity) => ({
                value: keyOf(owner.id, entity.id),
                label: entity.name,
                description: `${entity.taxId ? `ИНН ${entity.taxId} · ` : ""}${owner.name}${other}`,
                keywords: `${keywords} ${entity.name} ${entity.taxId ?? ""}`,
            }));
            return [
                ...entities,
                {
                    value: keyOf(owner.id),
                    label: owner.name,
                    description: `Без юрлица, лично${other}`,
                    keywords,
                },
            ];
        });
    // Убранное из карточки юрлицо остаётся у старой выплаты
    const { payee } = placement;
    if (
        payee &&
        !options.some(
            (o) => o.value === keyOf(payee.owner.id, payee.entity?.id),
        )
    ) {
        options.unshift({
            value: keyOf(payee.owner.id, payee.entity?.id),
            label: payee.entity?.name ?? payee.owner.name,
            description: payee.owner.name,
            keywords: payee.owner.name,
        });
    }
    // Если у канала одно юрлицо, выбирать не из чего: подставляем сразу
    const own = owners
        .filter(runs)
        .flatMap((owner) =>
            owner.entities.length
                ? owner.entities.map((entity) => keyOf(owner.id, entity.id))
                : [keyOf(owner.id)],
        );
    const value = picked ?? (own.length === 1 ? own[0] : null);

    const submit = () => {
        const [ownerId, entityId] = (value ?? "").split(":").map(Number);
        save.mutate({
            dealId,
            id: placement.id,
            paidAt,
            ...(ownerId && { payeeOwnerId: ownerId }),
            ...(entityId && { payeeEntityId: entityId }),
        });
    };

    if (isCreating) {
        return (
            <OwnerDialog
                onClose={() => setIsCreating(false)}
                onSaved={(owner) =>
                    setPicked(keyOf(owner.id, owner.entities[0]?.id))
                }
            />
        );
    }

    return (
        <AdminModal
            isOpen
            title={`Выплата: ${placement.channelName}`}
            confirmText={placement.paidAt ? "Сохранить" : "Выплачено"}
            error={getErrorMessage(save.error)}
            loading={save.isPending}
            onConfirm={submit}
            onClose={onClose}
        >
            <p className="text-[15px] text-muted">
                Сумма{" "}
                <b className="font-semibold text-ink">
                    {format.rub(placement.cost)}
                </b>
            </p>
            <AdminField
                label="Кому заплатили"
                as="div"
                hint={
                    value
                        ? undefined
                        : "Можно не указывать, но тогда в отчёте выплата будет без получателя"
                }
            >
                <AdminSelect
                    placeholder="Админ или его юрлицо"
                    isSearchable
                    isLoading={isLoading}
                    value={value}
                    options={options}
                    onChange={(next) =>
                        setPicked(next === null ? null : String(next))
                    }
                />
                <div>
                    <AdminButton
                        variant="secondary"
                        onClick={() => setIsCreating(true)}
                    >
                        <Plus size={16} /> Новый админ
                    </AdminButton>
                </div>
            </AdminField>
            <AdminField label="Дата">
                <AdminDatePicker
                    value={paidAt}
                    onChange={setPaidAt}
                    max={todayMskIso()}
                />
            </AdminField>
        </AdminModal>
    );
};
