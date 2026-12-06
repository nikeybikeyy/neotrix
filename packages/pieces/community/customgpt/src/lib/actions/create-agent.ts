import { createAction, Property } from '@neotrix/pieces-framework';
import { customgptAuth } from '../common/auth';
import { makeRequest } from '../common/client';
import { HttpMethod } from '@neotrix/pieces-common';

export const createAgent = createAction({
  auth: customgptAuth,
  name: 'createAgent',
  displayName: 'Create Agent',
  description:
    'Create a new CustomGPT agent by importing data from a sitemap or file',
  props: {
    project_name: Property.ShortText({
      displayName: 'Project Name',
      description: 'The name for your agent/project',
      required: true,
    }),
    sitemNT_path: Property.ShortText({
      displayName: 'Sitemap URL',
      description:
        'URL to a sitemap for importing agent knowledge (leave empty if uploading a file)',
      required: false,
    }),
    file: Property.File({
      displayName: 'File',
      description:
        'Upload a file (text, audio, or video format) for agent knowledge (leave empty if using sitemap)',
      required: false,
    }),
  },
  async run(context) {
    const { project_name, sitemNT_path, file } = context.propsValue;

    const body: any = {
      project_name,
    };

    if (sitemNT_path) {
      body.sitemNT_path = sitemNT_path;
    }

    if (file) {
      body.file = file;
    }

    const response = await makeRequest(
      context.auth.secret_text,
      HttpMethod.POST,
      '/projects',
      body
    );

    return response;
  },
});
