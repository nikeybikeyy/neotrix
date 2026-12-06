import { NodeMeta } from '../../base-types'

export const meta: NodeMeta = {
  id: 'http-get',
  name: 'HTTP GET Request',
  category: 'http_api',
  version: '1.0.0',
  description: 'Send an HTTP GET request to any external API or webhook URL. Supports Handlebars templating, custom headers, and query parameters.',
  tags: ['http', 'get', 'fetch', 'api', 'request', 'webhook'],
  requiresCredential: true,
  credentialCapability: 'get',
}
