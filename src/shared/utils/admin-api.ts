import axios from "axios";

const LOGIN_PATH = "/admin/auth";

/**
 * На поддомене crm. API ходит через тот же адрес (nginx отдаёт /api бэкенду),
 * поэтому кука входа живёт только на crm. и не нужна на основном сайте.
 */
const getBaseUrl = () =>
    typeof window !== "undefined" && window.location.hostname.startsWith("crm.")
        ? "/api/admin"
        : `${process.env.NEXT_PUBLIC_API_HOST}/admin`;

export const $apiAdmin = axios.create({
    baseURL: getBaseUrl(),
    headers: {
        'Content-Type': 'application/json',
    },
    // Браузер отправляет httpOnly-куку входа на бэкенд
    withCredentials: true
});

type ConfirmHandler = () => Promise<boolean>;
let confirmHandler: ConfirmHandler | null = null;

/** Кто показывает окно с кодом, когда сервер просит подтвердить действие. */
export const setConfirmHandler = (handler: ConfirmHandler | null) => {
    confirmHandler = handler;
};

$apiAdmin.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (
            error.response?.data?.code === 'CONFIRM_REQUIRED' &&
            confirmHandler &&
            (await confirmHandler())
        ) {
            return $apiAdmin.request(error.config);
        }

        // Неверный пароль при входе — обычная ошибка формы, не повод уходить со страницы
        const isLogin = error.config?.url?.includes('/login');

        if (
            error.response?.status === 401 &&
            !isLogin &&
            typeof window !== 'undefined' &&
            window.location.pathname !== LOGIN_PATH
        ) {
            window.location.href = LOGIN_PATH;
        }

        throw error;
    }
)
