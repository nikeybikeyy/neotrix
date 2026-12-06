import { HttpMethod } from '@neotrix/pieces-common';
import { createAction } from '@neotrix/pieces-framework';
import { hedyAuth } from '../../auth';
import { HedyApiClient, unwrapResource } from '../../common/client';
import { commonProps } from '../../common/props';
import { Highlight } from '../../common/types';

export const getHighlight = createAction({
  auth: hedyAuth,
  name: 'get-highlight',
  displayName: 'Get Highlight',
  description: 'Retrieve a specific highlight by ID.',
  props: {
    highlightId: commonProps.highlightId,
  },
  async run(context) {
    const highlightId = context.propsValue.highlightId as string;
    const client = new HedyApiClient(context.auth.secret_text);
    const response = await client.request<Highlight>({
      method: HttpMethod.GET,
      path: `/highlights/${highlightId}`,
    });

    return unwrapResource(response);
  },
});
