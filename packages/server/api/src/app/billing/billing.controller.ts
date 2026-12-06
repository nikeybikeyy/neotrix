/**
 * Billing API Controller
 * 
 * Provides REST endpoints for the billing system:
 * - GET  /billing/plans       — List available plans with local currency pricing
 * - GET  /billing/usage       — Get current usage for the authenticated platform
 * - POST /billing/checkout    — Create a checkout session via the appropriate gateway
 * - POST /billing/webhook/:provider — Handle payment provider webhooks
 * - GET  /billing/gateways    — List available payment gateways
 */

import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { securityAccess } from '@neotrix/server-shared'
import { PrincipalType } from '@neotrix/shared'
import { StatusCodes } from 'http-status-codes'
import { BillingPlan, paymentGatewayService } from './payment-gateway.service'
import { usageMeteringService } from './usage-metering.service'

export const billingController: FastifyPluginAsyncTypebox = async (fastify) => {

  // List available plans with pricing
  fastify.get('/billing/plans', {
    config: { security: securityAccess.public() },
  }, async (request, reply) => {
    const currency = (request.query as { currency?: string }).currency || 'USD'
    const pricing = paymentGatewayService(request.log).getPricingForCurrency(currency)
    return reply.status(StatusCodes.OK).send({ pricing })
  })

  fastify.get('/billing/usage', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const platformId = request.principal?.platform?.id || 'default'
    const plan = request.principal?.platform?.plan || BillingPlan.FREE
    const usage = await usageMeteringService(request.log).getUsage(platformId, plan)
    return reply.status(StatusCodes.OK).send(usage)
  })

  // Create checkout session
  fastify.post('/billing/checkout', {
    config: { security: securityAccess.publicPlatform([PrincipalType.USER]) },
  }, async (request, reply) => {
    const body = request.body as {
      planId: BillingPlan
      currency: string
      period: 'monthly' | 'yearly'
    }
    const platformId = request.principal?.platform?.id || 'default'
    const email = request.principal?.email || ''

    const gateway = paymentGatewayService(request.log).getGatewayForCurrency(body.currency)
    if (!gateway) {
      return reply.status(StatusCodes.BAD_REQUEST).send({
        error: `No payment gateway available for currency: ${body.currency}`,
      })
    }

    const result = await gateway.createCheckout({
      planId: body.planId,
      currency: body.currency,
      email,
      platformId,
      period: body.period,
    })

    return reply.status(result.success ? StatusCodes.OK : StatusCodes.BAD_GATEWAY).send(result)
  })

  // Payment provider webhooks
  fastify.post('/billing/webhook/:provider', {
    config: { security: securityAccess.public(), rawBody: true },
  }, async (request, reply) => {
    const { provider } = request.params as { provider: string }
    const signature = (request.headers['x-webhook-signature'] || '') as string

    const gateway = paymentGatewayService(request.log)
      .listGateways()
      .find(g => g.name === provider)

    if (!gateway) {
      return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Unknown provider' })
    }

    // Route to the correct gateway handler
    const gateways: Record<string, (body: unknown, sig: string) => Promise<{ event: string; platformId: string }>> = {
      paypal: async (body, sig) => {
        const { PayPalGateway } = await import('./payment-gateway.service')
        return new PayPalGateway().handleWebhook(body, sig)
      },
      paymob: async (body, sig) => {
        const { PaymobGateway } = await import('./payment-gateway.service')
        return new PaymobGateway().handleWebhook(body, sig)
      },
      fawry: async (body, sig) => {
        const { FawryGateway } = await import('./payment-gateway.service')
        return new FawryGateway().handleWebhook(body, sig)
      },
    }

    const handler = gateways[provider]
    if (!handler) {
      return reply.status(StatusCodes.NOT_FOUND).send({ error: 'Provider not implemented' })
    }

    try {
      const result = await handler(request.body, signature)
      request.log.info({ provider, event: result.event, platformId: result.platformId }, '[Billing] Webhook processed')
      return reply.status(StatusCodes.OK).send({ received: true })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown webhook error'
      request.log.error({ provider, error: message }, '[Billing] Webhook failed')
      return reply.status(StatusCodes.BAD_REQUEST).send({ error: message })
    }
  })

  // List available payment gateways
  fastify.get('/billing/gateways', {
    config: { security: securityAccess.public() },
  }, async (request, reply) => {
    const gateways = paymentGatewayService(request.log).listGateways()
    return reply.status(StatusCodes.OK).send({ gateways })
  })
}
