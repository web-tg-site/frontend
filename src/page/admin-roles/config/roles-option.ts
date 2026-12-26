import { AdminSelectOption } from "@/shared/admin"

export const ROLES_OPTION: AdminSelectOption[] = [
    {
        value: 'moderator',
        label: 'Менеджер'
    },
    {
        value: 'admin',
        label: 'Суперадмин'
    },
    {
        value: 'founder',
        label: 'Основатель'
    }
]
