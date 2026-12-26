import type { AdminBadgeTone } from "@/shared/admin";
import { PersonalSelectionStatus } from "../types/perosnal-selection.types";

export const STATUS_BADGES: Record<
    PersonalSelectionStatus,
    { label: string; tone: AdminBadgeTone }
> = {
    [PersonalSelectionStatus.send]: { label: "Отправлено", tone: "warning" },
    [PersonalSelectionStatus.draft]: { label: "Черновик", tone: "neutral" },
    [PersonalSelectionStatus.agreed]: { label: "Согласовано", tone: "positive" },
    [PersonalSelectionStatus.archive]: { label: "Архив", tone: "muted" },
};
