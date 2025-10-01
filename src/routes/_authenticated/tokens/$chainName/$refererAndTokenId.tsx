import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import TokensPage from '@/features/tokens'

export const Route = createFileRoute(
  '/_authenticated/tokens/$chainName/$refererAndTokenId'
)({
  // Query parameters validation
  validateSearch: z
    .object({
      tab: z.enum(['overview', 'transactions', 'holders']).optional(),
      page: z.number().optional(),
    })
    .optional(),

  component: TokensPage,
})
