import axios, { AxiosError } from "axios";

interface NestErrorResponse {
    message: string | string[];
    error: string;
    statusCode: number;
}

/**
 * RU: Обработка ошибок Axios, пришедших из NestJS.
 * EN: Handles Axios errors returned by a NestJS backend.
 *
 * @param error - Любая ошибка (unknown)
 * @returns string - Текст ошибки для показа пользователю
 * @returns null - Ошибок нет
 */
export const getErrorMessage = (error: unknown): string | null => {
    if (!error) {
        return null;
    }

    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<NestErrorResponse>;

        if (axiosError.response) {
            const data = axiosError.response.data;

            if (data && data.message) {
                if (Array.isArray(data.message)) {
                    return data.message.join(", ");
                }

                return data.message;
            }

            return axiosError.response.statusText || "Ошибка сервера";
        }

        if (axiosError.request) {
            return "Ошибка сервера. Ответ от сервера не был получен";
        }

        return axiosError.message;
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Неизвестная ошибка. Пожалуйста, попробуйте позже";
};
