import { api } from '@/lib/api';
import { ListProjectRequestForPlatformQueryParams } from '@neotrix/ee-shared';
import { ProjectWithLimits, SeekPage } from '@neotrix/shared';

export const platformProjectApi = {
  list: async (
    params: ListProjectRequestForPlatformQueryParams,
  ): Promise<SeekPage<ProjectWithLimits>> => {
    return api.get<SeekPage<ProjectWithLimits>>(`/v1/projects`, params);
  },
};
