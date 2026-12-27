export interface AdminRoleUser {
    id: number;
    name: string;
    email: string;
    role: string;
}

export interface AdminRolesTableProps {
    items: AdminRoleUser[];
    isLoading: boolean;
    searchTerm?: string;
    onEditEmail: (user: AdminRoleUser) => void;
    onDelete: (id: number) => void;
    onRoleChange: (id: number, newRole: string) => void;
}
