import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { AdminResponse } from "@/shared/types";
import { $apiAdmin } from "@/shared/utils";

export const ADMIN_PROFILE_QUERY_KEY = ["admin-profile"];

/** Кто вошёл в админку: имя, почта, роль. */
export const useAdminProfile = () =>
    useQuery({
        queryKey: ADMIN_PROFILE_QUERY_KEY,
        queryFn: async () =>
            (await $apiAdmin.get<AdminResponse>("/profile")).data,
        retry: (count, error) =>
            !(isAxiosError(error) && error.response?.status === 401) &&
            count < 3,
    });
