import { NodeMeta } from '../../base-types'

export const meta: NodeMeta = {
  id: 'pg-query',
  name: 'PostgreSQL Query',
  category: 'data_db',
  version: '1.0.0',
  description: 'Connect to an external PostgreSQL database and execute a raw SQL query. Credentials are required and safely injected.',
  tags: ['database', 'postgres', 'sql', 'query', 'data'],
  requiresCredential: true,
  credentialCapability: 'query',
}
