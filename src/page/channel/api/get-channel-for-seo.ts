import { ChannelResponse } from '@/shared/types';
import { $api } from '@/shared/utils';
import { isAxiosError } from 'axios';
import { cache } from 'react';

/** missing: канала нет или он скрыт с сайта; null без missing — API не ответил */
export const getChannelForSeo = cache(async (slug: string): Promise<{
    channel: ChannelResponse | null;
    missing: boolean;
}> => {
    try {
        const { data } = await $api.get<ChannelResponse>(`/channel/${slug}`);

        return { channel: data, missing: false };
    } catch (error) {
        return {
            channel: null,
            missing: isAxiosError(error) && error.response?.status === 404,
        };
    }
});
