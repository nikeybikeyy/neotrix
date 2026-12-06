import {
  GetCurrentUserRequestQuery,
  UserWithMetaInformationAndProject,
} from '@neotrix/shared';

import { api } from './api';

export const userApi = {
  getCurrentUser(query: GetCurrentUserRequestQuery) {
    return api.get<UserWithMetaInformationAndProject>('/v1/users/me', query);
  },
};
