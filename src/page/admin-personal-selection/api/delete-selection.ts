import { $apiAdmin } from "@/shared/utils";

export const deleteSelection = (id: string) =>
    $apiAdmin.delete(`/personal-selection/${id}`);
