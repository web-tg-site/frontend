import { useQuery } from "@tanstack/react-query";
import { $apiAdmin } from "@/shared/utils";
import type { SelectionViews } from "../types/perosnal-selection.types";

/** Просмотры подборок клиентами по адресу подборки. */
export const useSelectionViews = () =>
    useQuery({
        queryKey: ["Selection Views"],
        queryFn: async () => {
            const { data } = await $apiAdmin.get<
                (SelectionViews & { slug: string })[]
            >("/analytics/selections");
            return Object.fromEntries(data.map((item) => [item.slug, item]));
        },
    });
