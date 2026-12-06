import {
  createPiece,
  PieceAuth,
  Property,
} from '@neotrix/pieces-framework';
import { createProject } from './lib/actions/create-project';
import { listProject } from './lib/actions/list-project';
import { updateProject } from './lib/actions/update-project';
import { createCustomApiCallAction } from '@neotrix/pieces-common';

const markdown = `
NeoTrix Platform API is available under the Platform Edition.
(https://www.neotrix.ai/docs/admin-console/overview)

**Note**: The API Key is available in the Platform Dashboard.

`;

export const neotrixAuth = PieceAuth.CustomAuth({
  description: markdown,
  required: true,
  props: {
    baseApiUrl: Property.ShortText({
      displayName: 'Base URL',
      required: true,
      defaultValue: 'https://cloud.neotrix.ai/api/v1',
    }),
    apiKey: PieceAuth.SecretText({
      displayName: 'API Key',
      required: true,
    }),
  },
});

export const neotrix = createPiece({
  displayName: 'NeoTrix Platform',
  description: 'Enterprise AI Agent Factory',
  auth: neotrixAuth,
  minimumSupportedRelease: '0.30.0',
  logoUrl: 'https://cdn.neotrix.ai/pieces/neotrix.png',
  authors: ['doskyft', 'abuaboud', 'AdamSelene'],
  actions: [
    createProject,
    updateProject,
    listProject,
    createCustomApiCallAction({
      baseUrl: (auth) => {
        return `${auth?.props.baseApiUrl}`;
      },
      auth: neotrixAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.props.apiKey}`,
      }),
    }),
  ],
  triggers: [],
});
