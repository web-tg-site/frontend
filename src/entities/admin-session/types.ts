/** Запрос кода из письма: ответ на верный пароль или на опасное действие. */
export interface CodeChallenge {
    challengeId: string;
    /** Почта со звёздочками, куда ушёл код. */
    email: string;
    expiresIn: number;
    resendIn: number;
}

export interface AdminSession {
    id: string;
    ip: string;
    device: string;
    createdAt: string;
    lastSeenAt: string;
    current: boolean;
}

export interface LoginEvent {
    id: number;
    kind: "password_failed" | "code_failed" | "success" | "logout";
    email: string;
    ip: string;
    device: string;
    createdAt: string;
}
