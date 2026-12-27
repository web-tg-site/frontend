import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/shared/lib/toast";
import { $apiAdmin, getErrorMessage } from "@/shared/utils";
import type { AdminSession, CodeChallenge, LoginEvent } from "./types";

const post = async <T>(url: string, data?: object) =>
    (await $apiAdmin.post<T>(url, data)).data;

type CodeInput = { challengeId: string; code: string };

export const sessionApi = {
    login: (data: { email: string; password: string }) =>
        post<CodeChallenge>("/login", data),
    verifyLogin: (data: CodeInput) => post("/login/verify", data),
    requestConfirm: () => post<CodeChallenge>("/confirm"),
    verifyConfirm: (data: CodeInput) => post("/confirm/verify", data),
    resendCode: (challengeId: string) =>
        post<CodeChallenge>("/code/resend", { challengeId }),
    /** «Забыли пароль?»: ответ одинаковый, даже если такой почты нет. */
    requestReset: (email: string) =>
        post<CodeChallenge>("/password/reset", { email }),
    resetPassword: (data: CodeInput & { email: string; newPassword: string }) =>
        post("/password/reset/verify", data),
    logout: () => post("/logout"),
};

const SESSIONS_KEY = ["admin-sessions"];

export const useSessions = () =>
    useQuery({
        queryKey: SESSIONS_KEY,
        queryFn: async () =>
            (await $apiAdmin.get<AdminSession[]>("/sessions")).data,
        staleTime: 0,
    });

export const useLoginEvents = () =>
    useQuery({
        queryKey: ["admin-login-events"],
        queryFn: async () =>
            (await $apiAdmin.get<LoginEvent[]>("/login-events")).data,
        staleTime: 0,
    });

/** Закрывает один вход по id, а без id — все, кроме текущего. */
export const useCloseSession = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: (id?: string) =>
            $apiAdmin.delete(id ? `/sessions/${id}` : "/sessions"),
        onSuccess: (_, id) =>
            toast.success(id ? "Вход закрыт" : "Остальные входы закрыты"),
        onError: (error) => toast.error(getErrorMessage(error)),
        onSettled: () =>
            queryClient.invalidateQueries({ queryKey: SESSIONS_KEY }),
    });
};
