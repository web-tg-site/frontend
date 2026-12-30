"use client";

import { LevyCheckbox } from "./levy-checkbox";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import {
    ClientPicker,
    CONTRACTS,
    crmApi,
    useCrmAction,
    useManagers,
    type Deal,
    type DealContract,
} from "@/entities/crm";
import { ClientDialog } from "@/page/admin-clients/client-dialog";
import {
    AdminField,
    AdminIconButton,
    AdminInput,
    AdminModal,
    AdminSegmentedControl,
    AdminSelect,
    AdminTextarea,
} from "@/shared/admin";
import { getErrorMessage, parseRubles, toRublesInput } from "@/shared/utils";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";

/** С чего начинается новая РК: клиент из карточки или имя из заявки */
export interface DealStart {
    clientId?: number | null;
    /** Имя из заявки: подсказка, клиента всё равно выбирают из базы */
    clientHint?: string;
    note?: string;
    managerId?: number | null;
    leadId?: number;
}

/**
 * Шаг 1: сама РК — клиент, название, сумма, менеджер, договор, заметка.
 * Размещения добавляют потом по одному внутри РК.
 */
export const DealDialog = ({
    deal,
    start,
    onClose,
}: {
    deal?: Deal;
    start?: DealStart;
    onClose: () => void;
}) => {
    const router = useRouter();
    const { data: profile } = useAdminProfile();
    const seesAllDeals = profile?.access.includes("all_deals") ?? false;
    const managers = useManagers(seesAllDeals);

    const [clientId, setClientId] = useState<number | null>(
        deal?.clientId ?? start?.clientId ?? null,
    );
    const [title, setTitle] = useState(deal?.title ?? "");
    const [amount, setAmount] = useState(toRublesInput(deal?.amount));
    const [managerId, setManagerId] = useState<number | null>(
        deal
            ? (deal.manager?.id ?? null)
            : (start?.managerId ?? profile?.id ?? null),
    );
    const [contract, setContract] = useState<DealContract>(
        deal?.contract ?? "service",
    );
    const [levyApplies, setLevyApplies] = useState(deal?.levyApplies ?? true);
    const [kickback, setKickback] = useState(
        toRublesInput(deal?.kickback || null),
    );
    const [note, setNote] = useState(deal?.note ?? start?.note ?? "");
    const [showErrors, setShowErrors] = useState(false);
    const [creatingClient, setCreatingClient] = useState(false);

    const save = useCrmAction(crmApi.saveDeal, {
        success: deal ? "РК сохранена" : "РК создана: добавьте размещения",
        silentError: true,
        onDone: (saved) => {
            onClose();
            if (!deal) router.push(`/admin/deals/${saved.id}`);
        },
    });

    const kopecks = amount.trim() ? parseRubles(amount) : null;
    const amountError =
        amount.trim() && (kopecks === null || kopecks < 0)
            ? "Сумма числом, например 300 000"
            : undefined;
    const kickbackSum = kickback.trim() ? parseRubles(kickback) : 0;
    const kickbackError =
        kickbackSum === null || kickbackSum < 0
            ? "Сумма числом, например 10 000"
            : undefined;
    const hint = start?.clientHint?.trim();

    const submit = () => {
        setShowErrors(true);
        if (!clientId || amountError || kickbackSum === null || kickbackError)
            return;
        save.mutate({
            id: deal?.id,
            title: title.trim(),
            clientId,
            contract,
            levyApplies,
            kickback: kickbackSum,
            amount: kopecks,
            note,
            ...(seesAllDeals && { managerId }),
            ...(!deal && start?.leadId && { leadId: start.leadId }),
        });
    };

    return (
        <>
            <AdminModal
                isOpen
                title={deal ? `РК №${deal.id}` : "Новая РК"}
                confirmText={deal ? "Сохранить" : "Создать РК"}
                error={getErrorMessage(save.error)}
                loading={save.isPending}
                onConfirm={submit}
                onClose={onClose}
            >
                <AdminField
                    label="Клиент"
                    as="div"
                    hint={
                        hint && !clientId
                            ? `Из заявки: «${hint}». Выберите его в базе или создайте карточку`
                            : undefined
                    }
                >
                    <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                            <ClientPicker
                                value={{ clientId, name: "" }}
                                onChange={({ clientId: next }) =>
                                    setClientId(next)
                                }
                                error={
                                    showErrors && !clientId
                                        ? "Выберите клиента"
                                        : undefined
                                }
                            />
                        </div>
                        <AdminIconButton
                            label="Новый клиент"
                            className="mt-1.5 h-11 w-11"
                            onClick={() => setCreatingClient(true)}
                        >
                            <UserPlus size={17} />
                        </AdminIconButton>
                    </div>
                </AdminField>

                <AdminField
                    label="Название РК"
                    hint="Например: «Новогодняя, Telegram». Пусто — покажем имя клиента"
                >
                    <AdminInput
                        maxLength={200}
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                    />
                </AdminField>

                <AdminField
                    label="Сумма всей РК, ₽"
                    hint="Сколько клиент платит за всю кампанию. Пусто — посчитаем по размещениям"
                >
                    <AdminInput
                        inputMode="decimal"
                        placeholder="300 000"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        error={amountError}
                    />
                </AdminField>

                {seesAllDeals && (
                    <AdminField label="Менеджер" as="div">
                        <AdminSelect
                            placeholder="Не назначен"
                            value={managerId}
                            isLoading={managers.isLoading}
                            options={(managers.data ?? []).map((item) => ({
                                value: item.id,
                                label: item.name,
                            }))}
                            onChange={(value) =>
                                setManagerId(
                                    value === null ? null : Number(value),
                                )
                            }
                        />
                    </AdminField>
                )}

                <AdminField
                    label="Тип договора"
                    as="div"
                    hint={
                        contract === "service"
                            ? "Налог и сбор считаются со всей оплаты клиента"
                            : "Налог и сбор считаются только с нашего вознаграждения"
                    }
                >
                    <AdminSegmentedControl<DealContract>
                        aria-label="Тип договора"
                        tone="muted"
                        value={contract}
                        onChange={setContract}
                        options={[
                            { value: "service", label: CONTRACTS.service },
                            { value: "agency", label: CONTRACTS.agency },
                        ]}
                    />
                </AdminField>
                <LevyCheckbox checked={levyApplies} onChange={setLevyApplies} />

                <AdminField
                    label="БЭК, ₽, необязательно"
                    hint="Комиссия по этой РК. Вычитается из прибыли вместе с оплатами клиента"
                >
                    <AdminInput
                        inputMode="decimal"
                        placeholder="Если по сделке есть БЭК"
                        value={kickback}
                        onChange={(event) => setKickback(event.target.value)}
                        error={kickbackError}
                    />
                </AdminField>

                <AdminField label="Заметка, необязательно">
                    <AdminTextarea
                        rows={3}
                        maxLength={2000}
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                    />
                </AdminField>
            </AdminModal>

            {creatingClient && (
                <ClientDialog
                    defaultName={hint}
                    onClose={() => setCreatingClient(false)}
                    onSaved={(client) => setClientId(client.id)}
                />
            )}
        </>
    );
};
