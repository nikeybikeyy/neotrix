import { createPiece } from '@neotrix/pieces-framework';
import { PieceCategory } from '@neotrix/shared';
import { createPhotoPost } from './lib/actions/create-photo-post';
import { createPost } from './lib/actions/create-post';
import { createVideoPost } from './lib/actions/create-video-post';
import { facebookPagesAuth } from './lib/auth';

export { facebookPagesAuth };

export const facebookPages = createPiece({
  displayName: 'Facebook Pages',
  description: 'Manage your Facebook pages to grow your business',

  minimumSupportedRelease: '0.30.0',
  logoUrl: 'https://cdn.activepieces.com/pieces/facebook.png',
  categories: [PieceCategory.MARKETING],
  authors: ['kishanprmr', 'MoShizzle', 'khaledmashaly', 'abuaboud'],
  auth: facebookPagesAuth,
  actions: [createPost, createPhotoPost, createVideoPost],
  triggers: [],
});

export default facebookPages;
