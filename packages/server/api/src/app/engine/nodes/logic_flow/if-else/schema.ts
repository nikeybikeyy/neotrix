import { z } from 'zod'

export const configSchema = z.object({
  condition: z.string().min(1, 'Javascript condition expression is required').describe('A pure JS condition referencing "input" variables. E.g. "input.score > 5"'),
  continueOnBothBranches: z.boolean().default(false).describe('If true, both true/false ports will emit based on output.'),
})

export const inputSchema = z.any().describe('The incoming flow data that the condition evaluates against.')

export const outputSchema = z.object({
  result: z.boolean(),
  data: z.any()
})
