import { PieceAuth } from '@neotrix/pieces-framework';

export const rntIdTextAiAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: `You can obtain your API key from [Dashboard Settings](app.rntIdtextai.com).`,
  required: true,
});
