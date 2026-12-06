import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { marketplaceService } from './marketplace.service'

const typeMap: Record<string, 'agent' | 'workflow' | 'prompt'> = {
  agents: 'agent',
  workflows: 'workflow',
  prompts: 'prompt',
}

function resolveType(type: string): 'agent' | 'workflow' | 'prompt' {
  const resolved = typeMap[type]
  if (!resolved) throw new Error(`Invalid marketplace type '${type}'. Must be one of: agents, workflows, prompts`)
  return resolved
}

export const marketplaceController: FastifyPluginAsyncTypebox = async (fastify) => {
  const svc = marketplaceService(fastify.log)
  await svc.seedDefaults()

  fastify.get('/marketplace/:type/listings', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type } = request.params as { type: string }
    const query = request.query as { query?: string; category?: string; tags?: string; sort?: string; page?: string; limit?: string }
    try {
      const resolvedType = resolveType(type)
      const tags = query.tags ? query.tags.split(',') : undefined
      const page = query.page ? parseInt(query.page, 10) : 1
      const limit = query.limit ? parseInt(query.limit, 10) : 20
      const sort = query.sort as 'rating' | 'newest' | 'installs' | undefined
      const result = await svc.searchListings(resolvedType, query.query || '', query.category, tags, sort, page, limit)
      return reply.status(StatusCodes.OK).send(result)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to search listings'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/marketplace/:type/listings/featured', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type } = request.params as { type: string }
    try {
      const resolvedType = resolveType(type)
      const listings = await svc.getFeaturedListings(resolvedType)
      return reply.status(StatusCodes.OK).send(listings)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get featured listings'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/marketplace/:type/listings/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type, id } = request.params as { type: string; id: string }
    try {
      const resolvedType = resolveType(type)
      const listing = await svc.getListing(resolvedType, id)
      if (!listing) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Listing not found' })
      return reply.status(StatusCodes.OK).send(listing)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get listing'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.post('/marketplace/:type/listings', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type } = request.params as { type: string }
    const body = request.body as Record<string, unknown>
    try {
      const resolvedType = resolveType(type)
      const listing = await svc.publishListing(resolvedType, body)
      return reply.status(StatusCodes.CREATED).send(listing)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to publish listing'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.put('/marketplace/:type/listings/:id', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type, id } = request.params as { type: string; id: string }
    const body = request.body as Record<string, unknown>
    try {
      const resolvedType = resolveType(type)
      const listing = await svc.updateListing(resolvedType, id, body)
      if (!listing) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Listing not found' })
      return reply.status(StatusCodes.OK).send(listing)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update listing'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/marketplace/:type/categories', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type } = request.params as { type: string }
    try {
      const resolvedType = resolveType(type)
      const categories = await svc.getCategories(resolvedType)
      return reply.status(StatusCodes.OK).send(categories)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get categories'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/marketplace/:type/listings/:id/reviews', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type, id } = request.params as { type: string; id: string }
    try {
      const resolvedType = resolveType(type)
      const reviews = await svc.getReviews(resolvedType, id)
      return reply.status(StatusCodes.OK).send(reviews)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get reviews'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.post('/marketplace/:type/listings/:id/reviews', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type, id } = request.params as { type: string; id: string }
    const body = request.body as { rating: number; content: string }
    const userId = request.principal?.platform?.id || request.principal?.id || 'anonymous'
    const userName = request.principal?.email || request.principal?.name || 'Anonymous'
    try {
      const resolvedType = resolveType(type)
      const review = await svc.addReview(resolvedType, id, userId, userName, body.rating, body.content)
      return reply.status(StatusCodes.CREATED).send(review)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add review'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.post('/marketplace/:type/listings/:id/install', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type, id } = request.params as { type: string; id: string }
    try {
      const resolvedType = resolveType(type)
      const listing = await svc.installListing(resolvedType, id)
      if (!listing) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Listing not found' })
      return reply.status(StatusCodes.OK).send({ installCount: listing.installCount })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to record install'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/marketplace/:type/listings/:id/versions', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type, id } = request.params as { type: string; id: string }
    try {
      const resolvedType = resolveType(type)
      const listing = await svc.getListing(resolvedType, id)
      if (!listing) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Listing not found' })
      return reply.status(StatusCodes.OK).send(listing.versions)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get versions'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  fastify.get('/marketplace/:type/listings/:id/versions/:version', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const { type, id, version } = request.params as { type: string; id: string; version: string }
    try {
      const resolvedType = resolveType(type)
      const versionEntry = await svc.getVersion(resolvedType, id, parseInt(version, 10))
      if (!versionEntry) return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Version not found' })
      return reply.status(StatusCodes.OK).send(versionEntry)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get version'
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })
}
