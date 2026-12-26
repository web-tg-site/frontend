import { useEffect, useRef } from "react";

/**
 * RU: Прокручивает капсулу вбок так, чтобы активный пункт был виден (нужно на телефоне).
 * EN: Scrolls a horizontal capsule so that its active item is visible.
 */
export const useScrollActiveIntoView = <T extends HTMLElement>(
    activeSelector: string,
    activeKey: unknown,
) => {
    const ref = useRef<T>(null);

    useEffect(() => {
        const track = ref.current;
        const active = track?.querySelector<HTMLElement>(activeSelector);
        if (!track || !active) return;

        track.scrollTo({
            left:
                active.offsetLeft -
                (track.clientWidth - active.offsetWidth) / 2,
        });
    }, [activeSelector, activeKey]);

    return ref;
};
