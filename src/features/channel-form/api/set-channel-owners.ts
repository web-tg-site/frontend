import { $apiAdmin } from '@/shared/utils';

export const setChannelOwners = (channelId: number, ownerIds: number[]) =>
    $apiAdmin.put(`/channel/${channelId}/owners`, { ownerIds });
