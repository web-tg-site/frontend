import { useEffect, useState } from "react";

/** Обратный отсчёт в секундах: [сколько осталось, запустить заново]. */
export const useCountdown = (initial: number) => {
    const [secondsLeft, setSecondsLeft] = useState(initial);

    useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
        return () => clearTimeout(timer);
    }, [secondsLeft]);

    return [secondsLeft, setSecondsLeft] as const;
};
