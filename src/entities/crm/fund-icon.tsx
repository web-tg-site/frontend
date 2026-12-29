import {
    Banknote,
    Briefcase,
    Building2,
    Coins,
    Gift,
    HandCoins,
    HeartHandshake,
    Landmark,
    Megaphone,
    PiggyBank,
    Plane,
    Receipt,
    Rocket,
    Server,
    ShieldCheck,
    Users,
    Wallet,
    Wrench,
    type LucideIcon,
} from "lucide-react";

/** Набор иконок фондов: ключ хранится в базе, иконка — здесь */
export const FUND_ICONS: { key: string; label: string; icon: LucideIcon }[] = [
    { key: "piggy", label: "Копилка", icon: PiggyBank },
    { key: "users", label: "Зарплаты", icon: Users },
    { key: "wallet", label: "Кошелёк", icon: Wallet },
    { key: "banknote", label: "Наличные", icon: Banknote },
    { key: "coins", label: "Монеты", icon: Coins },
    { key: "hand-coins", label: "Выплаты", icon: HandCoins },
    { key: "gift", label: "Премии", icon: Gift },
    { key: "landmark", label: "Налоги", icon: Landmark },
    { key: "receipt", label: "Счета", icon: Receipt },
    { key: "shield", label: "Резерв", icon: ShieldCheck },
    { key: "server", label: "Серверы", icon: Server },
    { key: "building", label: "Офис", icon: Building2 },
    { key: "megaphone", label: "Реклама", icon: Megaphone },
    { key: "briefcase", label: "Бизнес", icon: Briefcase },
    { key: "wrench", label: "Ремонт", icon: Wrench },
    { key: "rocket", label: "Развитие", icon: Rocket },
    { key: "plane", label: "Поездки", icon: Plane },
    { key: "heart", label: "Партнёры", icon: HeartHandshake },
];

export const fundIcon = (key?: string | null) =>
    FUND_ICONS.find((item) => item.key === key)?.icon ?? PiggyBank;

export const FundIcon = ({
    icon,
    size = 20,
}: {
    icon?: string | null;
    size?: number;
}) => {
    const found = FUND_ICONS.find((item) => item.key === icon);
    return found ? <found.icon size={size} /> : <PiggyBank size={size} />;
};
