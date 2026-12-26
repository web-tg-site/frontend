/** founder — основатель: права администратора плюс финансы */
export type AdminRole = 'admin' | 'moderator' | 'founder';

export interface AdminResponse {
    type: AdminRole;
    id: number;
    email: string;
    name: string;
}
