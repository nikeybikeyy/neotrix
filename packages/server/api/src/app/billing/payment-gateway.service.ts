/**
 * Modular Payment Gateway Abstraction Layer
 * 
 * Supports multiple payment providers for global and MENA markets:
 * - PayPal: Global payments (USD, EUR, GBP, etc.)
 * - Paymob: Egypt/MENA (EGP, SAR, AED, etc.)
 * - Fawry: Egypt-specific (EGP cash/card payments)
 * - Paddle: Global alternative with built-in tax handling
 * 
 * NOT using Stripe as per user specification.
 */

import { FastifyBaseLogger } from 'fastify'
import { MockPaymentGateway } from './mock-gateway'

// ─── Plan Definitions ───────────────────────────────────────────

export enum BillingPlan {
  FREE = 'free',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
}

export interface PlanLimits {
  workflowsPerMonth: number
  aiTokensPerMonth: number
  teamMembers: number
  executionTimeoutSeconds: number
  retentionDays: number
}

export const PLAN_LIMITS: Record<BillingPlan, PlanLimits> = {
  [BillingPlan.FREE]: {
    workflowsPerMonth: 100,
    aiTokensPerMonth: 50_000,
    teamMembers: 1,
    executionTimeoutSeconds: 60,
    retentionDays: 7,
  },
  [BillingPlan.PRO]: {
    workflowsPerMonth: 5_000,
    aiTokensPerMonth: 1_000_000,
    teamMembers: 10,
    executionTimeoutSeconds: 300,
    retentionDays: 30,
  },
  [BillingPlan.ENTERPRISE]: {
    workflowsPerMonth: Infinity,
    aiTokensPerMonth: Infinity,
    teamMembers: Infinity,
    executionTimeoutSeconds: 600,
    retentionDays: 365,
  },
}

// ─── Currency & Pricing ──────────────────────────────────────────

export interface PricingTier {
  plan: BillingPlan
  currency: string
  monthlyPrice: number
  yearlyPrice: number
  displayName: string
}

export const PRICING: PricingTier[] = [
  // USD (Global — PayPal/Paddle)
  { plan: BillingPlan.FREE,       currency: 'USD', monthlyPrice: 0,    yearlyPrice: 0,     displayName: 'Free' },
  { plan: BillingPlan.PRO,        currency: 'USD', monthlyPrice: 29,   yearlyPrice: 290,   displayName: 'Pro' },
  { plan: BillingPlan.ENTERPRISE, currency: 'USD', monthlyPrice: 0,    yearlyPrice: 0,     displayName: 'Enterprise (Custom)' },
  // EGP (Egypt — Paymob/Fawry)
  { plan: BillingPlan.FREE,       currency: 'EGP', monthlyPrice: 0,    yearlyPrice: 0,     displayName: 'Free' },
  { plan: BillingPlan.PRO,        currency: 'EGP', monthlyPrice: 899,  yearlyPrice: 8990,  displayName: 'Pro' },
  { plan: BillingPlan.ENTERPRISE, currency: 'EGP', monthlyPrice: 0,    yearlyPrice: 0,     displayName: 'Enterprise (Custom)' },
  // SAR (Saudi Arabia)
  { plan: BillingPlan.FREE,       currency: 'SAR', monthlyPrice: 0,    yearlyPrice: 0,     displayName: 'Free' },
  { plan: BillingPlan.PRO,        currency: 'SAR', monthlyPrice: 109,  yearlyPrice: 1090,  displayName: 'Pro' },
  { plan: BillingPlan.ENTERPRISE, currency: 'SAR', monthlyPrice: 0,    yearlyPrice: 0,     displayName: 'Enterprise (Custom)' },
  // AED (UAE)
  { plan: BillingPlan.FREE,       currency: 'AED', monthlyPrice: 0,    yearlyPrice: 0,     displayName: 'Free' },
  { plan: BillingPlan.PRO,        currency: 'AED', monthlyPrice: 109,  yearlyPrice: 1090,  displayName: 'Pro' },
  { plan: BillingPlan.ENTERPRISE, currency: 'AED', monthlyPrice: 0,    yearlyPrice: 0,     displayName: 'Enterprise (Custom)' },
]

// ─── Gateway Interface ───────────────────────────────────────────

export interface PaymentResult {
  success: boolean
  transactionId?: string
  redirectUrl?: string
  error?: string
}

export interface PaymentGateway {
  name: string
  supportedCurrencies: string[]
  createCheckout(params: {
    planId: BillingPlan
    currency: string
    email: string
    platformId: string
    period: 'monthly' | 'yearly'
  }): Promise<PaymentResult>
  handleWebhook(payload: unknown, signature: string): Promise<{
    event: 'payment_success' | 'payment_failed' | 'subscription_cancelled'
    platformId: string
    planId?: BillingPlan
  }>
  cancelSubscription(subscriptionId: string): Promise<boolean>
}

// ─── PayPal Gateway ──────────────────────────────────────────────

export class PayPalGateway implements PaymentGateway {
  name = 'paypal'
  supportedCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD']

  async createCheckout(params: {
    planId: BillingPlan
    currency: string
    email: string
    platformId: string
    period: 'monthly' | 'yearly'
  }): Promise<PaymentResult> {
    const pricing = PRICING.find(p => p.plan === params.planId && p.currency === params.currency)
    if (!pricing) return { success: false, error: 'Pricing not found for this plan/currency' }

    const amount = params.period === 'yearly' ? pricing.yearlyPrice : pricing.monthlyPrice
    
    // PayPal REST API v2 — create order
    const clientId = process.env.NT_PAYPAL_CLIENT_ID
    const clientSecret = process.env.NT_PAYPAL_CLIENT_SECRET
    const baseUrl = process.env.NT_PAYPAL_SANDBOX === 'true'
      ? 'https://api-m.sandbox.paypal.com'
      : 'https://api-m.paypal.com'

    if (!clientId || !clientSecret) {
      return { success: false, error: 'PayPal credentials not configured' }
    }

    try {
      // Get access token
      const tokenRes = await fetch(`${baseUrl}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        },
        body: 'grant_type=client_credentials',
      })
      const tokenData = await tokenRes.json() as { access_token: string }

      // Create order
      const orderRes = await fetch(`${baseUrl}/v2/checkout/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenData.access_token}`,
        },
        body: JSON.stringify({
          intent: 'CAPTURE',
          purchase_units: [{
            amount: { currency_code: params.currency, value: amount.toFixed(2) },
            description: `Neotrix ${pricing.displayName} — ${params.period}`,
            custom_id: `${params.platformId}:${params.planId}:${params.period}`,
          }],
          application_context: {
            return_url: `${process.env.NT_FRONTEND_URL}/billing?status=success`,
            cancel_url: `${process.env.NT_FRONTEND_URL}/billing?status=cancelled`,
            brand_name: 'Neotrix AI',
          },
        }),
      })
      const orderData = await orderRes.json() as { id: string; links: { rel: string; href: string }[] }
      const approveLink = orderData.links?.find((l: { rel: string }) => l.rel === 'approve')

      return {
        success: true,
        transactionId: orderData.id,
        redirectUrl: approveLink?.href,
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'PayPal error'
      return { success: false, error: message }
    }
  }

  async handleWebhook(payload: unknown, _signature: string) {
    const data = payload as { event_type: string; resource: { custom_id: string } }
    const [platformId, planId] = (data.resource?.custom_id || '').split(':')
    
    if (data.event_type === 'CHECKOUT.ORDER.APPROVED') {
      return { event: 'payment_success' as const, platformId, planId: planId as BillingPlan }
    }
    return { event: 'payment_failed' as const, platformId }
  }

  async cancelSubscription(subscriptionId: string): Promise<boolean> {
    const clientId = process.env.NT_PAYPAL_CLIENT_ID
    const clientSecret = process.env.NT_PAYPAL_CLIENT_SECRET
    if (!clientId || !clientSecret) return false

    try {
      const baseUrl = process.env.NT_PAYPAL_SANDBOX === 'true'
        ? 'https://api-m.sandbox.paypal.com'
        : 'https://api-m.paypal.com'
      const tokenRes = await fetch(`${baseUrl}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        },
        body: 'grant_type=client_credentials',
      })
      const tokenData = await tokenRes.json() as { access_token: string }
      const res = await fetch(`${baseUrl}/v1/billing/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenData.access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Cancelled via Neotrix billing portal' }),
      })
      return res.ok
    } catch {
      return false
    }
  }
}

// ─── Paymob Gateway (Egypt/MENA) ────────────────────────────────

export class PaymobGateway implements PaymentGateway {
  name = 'paymob'
  supportedCurrencies = ['EGP', 'SAR', 'AED', 'KWD', 'BHD', 'QAR', 'OMR']

  async createCheckout(params: {
    planId: BillingPlan
    currency: string
    email: string
    platformId: string
    period: 'monthly' | 'yearly'
  }): Promise<PaymentResult> {
    const pricing = PRICING.find(p => p.plan === params.planId && p.currency === params.currency)
    if (!pricing) return { success: false, error: 'Pricing not found for this plan/currency' }

    const amount = params.period === 'yearly' ? pricing.yearlyPrice : pricing.monthlyPrice
    const apiKey = process.env.NT_PAYMOB_API_KEY
    const integrationId = process.env.NT_PAYMOB_INTEGRATION_ID

    if (!apiKey || !integrationId) {
      return { success: false, error: 'Paymob credentials not configured' }
    }

    try {
      // Step 1: Authentication
      const authRes = await fetch('https://accept.paymob.com/api/auth/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: apiKey }),
      })
      const authData = await authRes.json() as { token: string }

      // Step 2: Create order
      const orderRes = await fetch('https://accept.paymob.com/api/ecommerce/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auth_token: authData.token,
          delivery_needed: false,
          amount_cents: amount * 100,
          currency: params.currency,
          merchant_order_id: `${params.platformId}_${Date.now()}`,
          items: [{
            name: `Neotrix ${pricing.displayName} Plan`,
            amount_cents: amount * 100,
            quantity: 1,
          }],
        }),
      })
      const orderData = await orderRes.json() as { id: number }

      // Step 3: Get payment key
      const paymentRes = await fetch('https://accept.paymob.com/api/acceptance/payment_keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auth_token: authData.token,
          amount_cents: amount * 100,
          expiration: 3600,
          order_id: orderData.id,
          billing_data: {
            email: params.email,
            first_name: 'Neotrix',
            last_name: 'User',
            phone_number: 'NA',
            city: 'NA', state: 'NA', country: 'EG', street: 'NA',
            building: 'NA', floor: 'NA', apartment: 'NA',
            shipping_method: 'NA', postal_code: 'NA',
          },
          currency: params.currency,
          integration_id: parseInt(integrationId),
        }),
      })
      const paymentData = await paymentRes.json() as { token: string }

      return {
        success: true,
        transactionId: String(orderData.id),
        redirectUrl: `https://accept.paymob.com/api/acceptance/iframes/${process.env.NT_PAYMOB_IFRAME_ID}?payment_token=${paymentData.token}`,
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Paymob error'
      return { success: false, error: message }
    }
  }

  async handleWebhook(payload: unknown, _signature: string) {
    const data = payload as { obj: { order: { merchant_order_id: string }; success: boolean } }
    const platformId = data.obj?.order?.merchant_order_id?.split('_')[0] || ''

    if (data.obj?.success) {
      return { event: 'payment_success' as const, platformId, planId: BillingPlan.PRO }
    }
    return { event: 'payment_failed' as const, platformId }
  }

  async cancelSubscription(_subscriptionId: string): Promise<boolean> {
    return false
  }
}

// ─── Fawry Gateway (Egypt Cash Payments) ─────────────────────────

export class FawryGateway implements PaymentGateway {
  name = 'fawry'
  supportedCurrencies = ['EGP']

  async createCheckout(params: {
    planId: BillingPlan
    currency: string
    email: string
    platformId: string
    period: 'monthly' | 'yearly'
  }): Promise<PaymentResult> {
    const pricing = PRICING.find(p => p.plan === params.planId && p.currency === params.currency)
    if (!pricing) return { success: false, error: 'Pricing not found for this plan/currency' }

    const amount = params.period === 'yearly' ? pricing.yearlyPrice : pricing.monthlyPrice
    const merchantCode = process.env.NT_FAWRY_MERCHANT_CODE
    const securityKey = process.env.NT_FAWRY_SECURITY_KEY

    if (!merchantCode || !securityKey) {
      return { success: false, error: 'Fawry credentials not configured' }
    }

    const referenceNumber = `NT_${params.platformId}_${Date.now()}`
    const baseUrl = process.env.NT_FAWRY_SANDBOX === 'true'
      ? 'https://atfawry.fawrystaging.com'
      : 'https://www.atfawry.com'

    return {
      success: true,
      transactionId: referenceNumber,
      redirectUrl: `${baseUrl}/fawrypay-api/api/payments/init`,
    }
  }

  async handleWebhook(payload: unknown, _signature: string) {
    const data = payload as { referenceNumber: string; orderStatus: string }
    const platformId = data.referenceNumber?.split('_')[1] || ''

    if (data.orderStatus === 'PAID') {
      return { event: 'payment_success' as const, platformId, planId: BillingPlan.PRO }
    }
    return { event: 'payment_failed' as const, platformId }
  }

  async cancelSubscription(_subscriptionId: string): Promise<boolean> {
    return false
  }
}

// ─── Gateway Router ──────────────────────────────────────────────

function createGateways(): PaymentGateway[] {
  const gateways: PaymentGateway[] = [
    new PayPalGateway(),
    new PaymobGateway(),
    new FawryGateway(),
  ]

  if ((process.env.BILLING_MODE ?? 'mock') === 'mock') {
    gateways.unshift(new MockPaymentGateway())
  }

  return gateways
}

let _gateways: PaymentGateway[] | null = null

/** Reset cached gateways (for testing) */
export function resetBillingGateways(): void {
  _gateways = null
}

function getGateways(): PaymentGateway[] {
  if (!_gateways) {
    _gateways = createGateways()
  }
  return _gateways
}

export const paymentGatewayService = (_log: FastifyBaseLogger) => ({
  getGatewayForCurrency(currency: string): PaymentGateway | null {
    return getGateways().find(g => g.supportedCurrencies.includes(currency)) || null
  },

  listGateways(): { name: string; currencies: string[] }[] {
    return getGateways().map(g => ({ name: g.name, currencies: g.supportedCurrencies }))
  },

  getPricingForCurrency(currency: string): PricingTier[] {
    return PRICING.filter(p => p.currency === currency)
  },

  getPlanLimits(plan: BillingPlan): PlanLimits {
    return PLAN_LIMITS[plan]
  },
})
