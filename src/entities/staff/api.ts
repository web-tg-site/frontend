import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CodeChallenge } from "@/entities/admin-session";
import { useToast } from "@/shared/lib/toast";
import type { AdminResponse } from "@/shared/types";
import { $apiAdmin } from "@/shared/utils";
import { ADMIN_PROFILE_QUERY_KEY } from "@/widgets/admin-shell/api/use-admin-profile";

const PEOPLE_KEY = ["admin-people"];

export type PersonPayload = Omit<AdminResponse, "id" | "photo"> & {
    /** undefined не меняет фото, null убирает. */
    photo?: string | null;
    password?: string;
};

export const staffApi = {
    updateProfile: (data: { name?: string; photo?: string | null }) =>
        $apiAdmin.put("/profile", data),
    changePassword: (data: { password: string; newPassword: string }) =>
        $apiAdmin.put("/password", data),
    requestEmail: async (email: string) =>
        (await $apiAdmin.post<CodeChallenge>("/profile/email", { email })).data,
    verifyEmail: (data: { challengeId: string; code: string }) =>
        $apiAdmin.post("/profile/email/verify", data),

    savePerson: ({ id, ...data }: Partial<PersonPayload> & { id?: number }) =>
        id
            ? $apiAdmin.put(`/people/${id}`, data)
            : $apiAdmin.post("/people", data),
    deletePerson: (id: number) => $apiAdmin.delete(`/people/${id}`),
};

export const usePeople = () =>
    useQuery({
        queryKey: PEOPLE_KEY,
        queryFn: async () =>
            (await $apiAdmin.get<AdminResponse[]>("/people")).data,
    });

/** Изменение людей или своего профиля: обновляет и список, и шапку. */
export const useStaffAction = <V>(
    action: (variables: V) => Promise<unknown>,
    { success, onDone }: { success: string; onDone?: () => void },
) => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: action,
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: PEOPLE_KEY }),
                queryClient.invalidateQueries({
                    queryKey: ADMIN_PROFILE_QUERY_KEY,
                }),
            ]);
            toast.success(success);
            onDone?.();
        },
    });
};
