import { RefreshCw } from "lucide-react";
import { format, type UsdtRate } from "@/entities/crm";
import { cn } from "@/shared/utils";

/** Курс USDT и суммы в рублях под полями цены */
export const UsdtRateNote = ({
    rate,
    loading,
    saved,
    live,
    price,
    payout,
    onUseLive,
    showError,
}: {
    rate: number | null;
    loading: boolean;
    /** Курс записан раньше, при создании размещения */
    saved: boolean;
    live?: UsdtRate;
    price: number | null;
    payout: number | null;
    onUseLive: () => void;
    showError: boolean;
}) => {
    if (!rate) {
        return (
            <div
                className={cn(
                    "rounded-[16px] px-4 py-3 text-[13px]",
                    showError && !loading
                        ? "bg-danger-soft text-danger"
                        : "bg-surface-2 text-muted",
                )}
            >
                {loading
                    ? "Загружаем текущий курс USDT…"
                    : "Не удалось получить курс USDT. Попробуйте позже или выберите другой способ оплаты."}
            </div>
        );
    }
    const time = live
        ? new Intl.DateTimeFormat("ru-RU", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Europe/Moscow",
          }).format(new Date(live.updatedAt))
        : null;
    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-[16px] bg-surface-2 px-4 py-3 text-[13px] text-muted">
            <span>
                <b className="font-semibold text-ink tabular-nums">
                    1 USDT = {format.rate(rate)}
                </b>{" "}
                {saved
                    ? "· курс, по которому записали"
                    : live?.source === "cbr"
                      ? "· курс доллара ЦБ (рыночный не загрузился)"
                      : `· рыночный курс${time ? `, ${time} МСК` : ""}`}
            </span>
            {saved && live && Math.abs(live.rate - rate) >= 0.01 && (
                <button
                    type="button"
                    onClick={onUseLive}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-accent hover:underline"
                >
                    <RefreshCw size={13} /> Пересчитать по текущему{" "}
                    {format.rate(live.rate)}
                </button>
            )}
            <span className="ml-auto tabular-nums">
                В рублях: клиент{" "}
                <b className="font-semibold text-ink">
                    {format.rub(price ?? 0)}
                </b>
                , админу{" "}
                <b className="font-semibold text-ink">
                    {format.rub(payout ?? 0)}
                </b>
            </span>
        </div>
    );
};
