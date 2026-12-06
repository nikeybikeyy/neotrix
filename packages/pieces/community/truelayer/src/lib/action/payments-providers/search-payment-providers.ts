import { httpClient, HttpMethod } from '@neotrix/pieces-common';
import { createAction } from '@neotrix/pieces-framework';
import { trueLayerCommon } from '../../common';

export const searchPaymentProviders = createAction({
  auth: trueLayerCommon.auth,
  name: 'search-payment-providers',
  displayName: 'Search Payment Providers',
  description: 'Returns a list of payment providers.',
  props: {},
  run: async (ctx) => {
    const response = await  httpClient.sendRequest({
      method: HttpMethod.POST,
      url: `${trueLayerCommon.baseUrl}/v3/payments-providers/search`,
      body: ctx.propsValue,
    })

    return response.body;
  },
});
