"use client";

import { useState } from "react";
import { History, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
    hasCustomAccess,
    ROLE_OPTIONS,
    ROLES,
    staffApi,
    usePeople,
    useStaffAction,
} from "@/entities/staff";
import {
    AdminAvatar,
    AdminButton,
    AdminHighlight,
    AdminIconButton,
    AdminInput,
    AdminPageHeader,
    AdminSelect,
    AdminTable,
    AdminTableRow,
} from "@/shared/admin";
import { useConfirm } from "@/shared/lib/confirm-dialog";
import type { AdminResponse } from "@/shared/types";
import { useAdminProfile } from "@/widgets/admin-shell/api/use-admin-profile";
import { SettingsTabs } from "@/widgets/settings-tabs";
import { LoginJournal } from "./login-journal";
import { PersonDialog } from "./person-dialog";

const COLUMNS = [
    { header: "Имя" },
    { header: "Роль" },
    { header: "Почта для входа" },
    { header: "", align: "right" as const },
];

const GRID =
    "grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.4fr)_84px] gap-4 items-center";

export const AdminPeople = () => {
    const { confirm } = useConfirm();
    const { data: profile } = useAdminProfile();
    const { data: people = [], isLoading } = usePeople();
    const [search, setSearch] = useState("");
    const [role, setRole] = useState<string | number | null>(null);
    const [dialog, setDialog] = useState<AdminResponse | "new" | null>(null);
    const [isJournalOpen, setIsJournalOpen] = useState(false);

    const remove = useStaffAction(staffApi.deletePerson, {
        success: "Сотрудник удалён",
    });

    const term = search.trim().toLowerCase();
    const visible = people.filter(
        (person) =>
            (!role || person.type === role) &&
            `${person.name} ${person.email}`.toLowerCase().includes(term),
    );

    const askRemove = (person: AdminResponse) =>
        confirm({
            title: "Удалить сотрудника?",
            description: `${person.name} сразу потеряет доступ. Сделки и заявки останутся без ответственного.`,
            confirmText: "Удалить",
            onConfirm: async () => {
                await remove.mutateAsync(person.id);
            },
        });

    return (
        <div>
            <AdminPageHeader
                title="Настройки"
                actions={
                    <>
                        <AdminButton
                            variant="secondary"
                            onClick={() => setIsJournalOpen(true)}
                        >
                            <History size={16} /> Журнал входов
                        </AdminButton>
                        <AdminButton onClick={() => setDialog("new")}>
                            <Plus size={16} /> Добавить
                        </AdminButton>
                    </>
                }
            />
            <SettingsTabs />

            <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_260px]">
                <AdminInput
                    placeholder="Поиск по имени и почте"
                    variant="alternative"
                    icon={<Search size={16} />}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
                <AdminSelect
                    placeholder="Все роли"
                    options={ROLE_OPTIONS}
                    value={role}
                    onChange={setRole}
                    variant="alternative"
                />
            </div>

            <AdminTable
                columns={COLUMNS}
                gridClassName={GRID}
                isLoading={isLoading}
                itemsCount={visible.length}
                searchTerm={search}
                emptyMessage="Никого не нашли"
                minWidth="760px"
            >
                {visible.map((person) => (
                    <AdminTableRow key={person.id} gridClassName={GRID}>
                        <span className="flex min-w-0 items-center gap-3">
                            <AdminAvatar
                                photoUrl={person.photo}
                                name={person.name}
                                size={36}
                                letters={1}
                            />
                            <span
                                className="truncate text-[15px] font-medium"
                                title={person.name}
                            >
                                <AdminHighlight
                                    text={person.name}
                                    term={search}
                                />
                            </span>
                        </span>
                        <span className="min-w-0 text-[15px]">
                            {ROLES[person.type].label}
                            {hasCustomAccess(person.type, person.access) && (
                                <small className="block text-xs text-muted">
                                    доступы изменены
                                </small>
                            )}
                        </span>
                        <span className="truncate text-muted">
                            {person.email}
                        </span>
                        <span className="flex justify-end gap-1.5">
                            <AdminIconButton
                                label={`Изменить: ${person.name}`}
                                onClick={() => setDialog(person)}
                            >
                                <Pencil size={15} />
                            </AdminIconButton>
                            {person.id !== profile?.id && (
                                <AdminIconButton
                                    label={`Удалить: ${person.name}`}
                                    tone="danger"
                                    onClick={() => askRemove(person)}
                                >
                                    <Trash2 size={15} />
                                </AdminIconButton>
                            )}
                        </span>
                    </AdminTableRow>
                ))}
            </AdminTable>

            {dialog && (
                <PersonDialog
                    person={dialog === "new" ? undefined : dialog}
                    isSelf={dialog !== "new" && dialog.id === profile?.id}
                    onClose={() => setDialog(null)}
                />
            )}
            {isJournalOpen && (
                <LoginJournal onClose={() => setIsJournalOpen(false)} />
            )}
        </div>
    );
};
