import { createAction } from '@neotrix/pieces-framework';
import { zooAuth } from '../../../index'
import { httpClient, HttpMethod } from '@neotrix/pieces-common';

export const getOpenApiSchemaAction = createAction({
  name: 'get_openapi_schema',
  displayName: 'Get OpenAPI Schema',
  description: 'Retrieve the OpenAPI schema for the Zoo API',
  auth: zooAuth,
  // category: 'Meta',
  props: {},
  async run({ auth }) {
    const response = await httpClient.sendRequest({
      method: HttpMethod.GET,
      url: 'https://api.zoo.dev/',
      headers: {
        Authorization: `Bearer ${auth.secret_text}`,
      },
    });
    return response.body;
  },
});
