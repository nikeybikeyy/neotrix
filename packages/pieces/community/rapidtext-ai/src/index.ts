import { createPiece } from '@neotrix/pieces-framework';
import { PieceCategory } from '@neotrix/shared';
import { generateArticleAction } from './lib/actions/generate-article';
import { sendPromptAction } from './lib/actions/send-prompt';
import { rntIdTextAiAuth } from './lib/common/auth';

export const rntIdtextAi = createPiece({
  displayName: 'RntIdText AI',
  auth: rntIdTextAiAuth,
  minimumSupportedRelease: '0.36.1',
  categories: [PieceCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: 'https://cdn.activepieces.com/pieces/rntIdtext-ai.png',
  authors: ['kishanprmr'],
  actions: [generateArticleAction, sendPromptAction],
  triggers: [],
});
