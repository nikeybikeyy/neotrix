import { NodeMeta } from '../../base-types'

export const meta: NodeMeta = {
  id: 'if-else',
  name: 'If/Else',
  category: 'logic_flow',
  version: '1.0.0',
  description: 'Evaluate a javascript condition string to output true or false branches. Security ensures isolated-vm sandbox context rendering.',
  tags: ['logic', 'branch', 'condition', 'flow'],
  requiresCredential: false,
}
