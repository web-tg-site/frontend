import { $apiAdmin } from "@/shared/utils";

export const updateAdminEmail = (id: number, email: string) =>
    $apiAdmin.put(`/update-email/${id}`, { email });
