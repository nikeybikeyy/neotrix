import { describe, it, expect, vi, beforeEach, beforeAll } from 'vitest'

import { BillingPlan, PLAN_LIMITS, PRICING, PayPalGateway, PaymobGateway, FawryGateway, paymentGatewayService, resetBillingGateways } from './payment-gateway.service'

describe('paymentGatewayService', () => {
  const mockLog = { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() } as any

  beforeAll(() => {
    process.env.BILLING_MODE = 'live'
  })

  describe('PRICING and PLAN_LIMITS', () => {
    it('should have defined pricing for all plans in USD', () => {
      const usdPrices = PRICING.filter(p => p.currency === 'USD')
      expect(usdPrices.length).toBeGreaterThanOrEqual(3)

      for (const plan of [BillingPlan.FREE, BillingPlan.PRO, BillingPlan.ENTERPRISE]) {
        expect(usdPrices.find(p => p.plan === plan)).toBeDefined()
      }
    })

    it('should have defined pricing for EGP', () => {
      const egpPrices = PRICING.filter(p => p.currency === 'EGP')
      expect(egpPrices.length).toBeGreaterThanOrEqual(3)
    })

    it('should have plan limits for all billing plans', () => {
      for (const plan of [BillingPlan.FREE, BillingPlan.PRO, BillingPlan.ENTERPRISE]) {
        expect(PLAN_LIMITS[plan]).toBeDefined()
        expect(PLAN_LIMITS[plan].retentionDays).toBeGreaterThan(0)
      }
    })

    it('should have Infinity limits for ENTERPRISE plan', () => {
      const enterprise = PLAN_LIMITS[BillingPlan.ENTERPRISE]
      expect(enterprise.workflowsPerMonth).toBe(Infinity)
      expect(enterprise.aiTokensPerMonth).toBe(Infinity)
      expect(enterprise.teamMembers).toBe(Infinity)
    })
  })

  describe('PayPalGateway', () => {
    let gateway: PayPalGateway

    beforeEach(() => {
      gateway = new PayPalGateway()
    })

    it('should support USD, EUR, GBP', () => {
      expect(gateway.supportedCurrencies).toContain('USD')
      expect(gateway.supportedCurrencies).toContain('EUR')
      expect(gateway.supportedCurrencies).toContain('GBP')
    })

    it('should return error when credentials are missing', async () => {
      delete process.env.NT_PAYPAL_CLIENT_ID
      delete process.env.NT_PAYPAL_CLIENT_SECRET

      const result = await gateway.createCheckout({
        planId: BillingPlan.PRO,
        currency: 'USD',
        email: 'test@test.com',
        platformId: 'test-id',
        period: 'monthly',
      })

      expect(result.success).toBe(false)
      expect(result.error).toContain('credentials')
    })

    it('should return false for cancelSubscription without credentials', async () => {
      delete process.env.NT_PAYPAL_CLIENT_ID
      delete process.env.NT_PAYPAL_CLIENT_SECRET

      const result = await gateway.cancelSubscription('sub-123')
      expect(result).toBe(false)
    })

    it('should return payment_failed for unknown webhook event', async () => {
      const result = await gateway.handleWebhook(
        { event_type: 'UNKNOWN', resource: { custom_id: '' } },
        '',
      )
      expect(result.event).toBe('payment_failed')
    })
  })

  describe('PaymobGateway', () => {
    let gateway: PaymobGateway

    beforeEach(() => {
      gateway = new PaymobGateway()
    })

    it('should support EGP, SAR, AED', () => {
      expect(gateway.supportedCurrencies).toContain('EGP')
      expect(gateway.supportedCurrencies).toContain('SAR')
      expect(gateway.supportedCurrencies).toContain('AED')
    })

    it('should return error when credentials are missing', async () => {
      delete process.env.NT_PAYMOB_API_KEY
      delete process.env.NT_PAYMOB_INTEGRATION_ID

      const result = await gateway.createCheckout({
        planId: BillingPlan.PRO,
        currency: 'EGP',
        email: 'test@test.com',
        platformId: 'test-id',
        period: 'monthly',
      })

      expect(result.success).toBe(false)
      expect(result.error).toContain('credentials')
    })

    it('should return false for cancelSubscription', async () => {
      const result = await gateway.cancelSubscription('sub-456')
      expect(result).toBe(false)
    })

    it('should handle payment_success webhook', async () => {
      const result = await gateway.handleWebhook(
        { obj: { order: { merchant_order_id: 'platform-id_12345' }, success: true } },
        '',
      )
      expect(result.event).toBe('payment_success')
      expect(result.platformId).toBe('platform-id')
    })

    it('should handle payment_failed webhook', async () => {
      const result = await gateway.handleWebhook(
        { obj: { order: { merchant_order_id: 'platform-id_12345' }, success: false } },
        '',
      )
      expect(result.event).toBe('payment_failed')
    })
  })

  describe('FawryGateway', () => {
    let gateway: FawryGateway

    beforeEach(() => {
      gateway = new FawryGateway()
    })

    it('should support EGP only', () => {
      expect(gateway.supportedCurrencies).toEqual(['EGP'])
    })

    it('should return error when credentials are missing', async () => {
      delete process.env.NT_FAWRY_MERCHANT_CODE
      delete process.env.NT_FAWRY_SECURITY_KEY

      const result = await gateway.createCheckout({
        planId: BillingPlan.PRO,
        currency: 'EGP',
        email: 'test@test.com',
        platformId: 'test-id',
        period: 'monthly',
      })

      expect(result.success).toBe(false)
      expect(result.error).toContain('credentials')
    })

    it('should create checkout successfully with credentials', async () => {
      process.env.NT_FAWRY_MERCHANT_CODE = 'test-merchant'
      process.env.NT_FAWRY_SECURITY_KEY = 'test-key'

      const result = await gateway.createCheckout({
        planId: BillingPlan.PRO,
        currency: 'EGP',
        email: 'test@test.com',
        platformId: 'test-id',
        period: 'monthly',
      })

      expect(result.success).toBe(true)
      expect(result.transactionId).toBeDefined()
      expect(result.redirectUrl).toContain('atfawry.com')
    })

    it('should return false for cancelSubscription', async () => {
      const result = await gateway.cancelSubscription('sub-789')
      expect(result).toBe(false)
    })

    it('should detect PAID webhook event', async () => {
      const result = await gateway.handleWebhook(
        { referenceNumber: 'NT_platform-id_12345', orderStatus: 'PAID' },
        '',
      )
      expect(result.event).toBe('payment_success')
    })

    it('should handle non-PAID webhook as failure', async () => {
      const result = await gateway.handleWebhook(
        { referenceNumber: 'NT_platform-id_12345', orderStatus: 'FAILED' },
        '',
      )
      expect(result.event).toBe('payment_failed')
    })
  })

  describe('MockPaymentGateway', () => {
    let MockGatewayClass: typeof import('./mock-gateway')['MockPaymentGateway']

    beforeAll(async () => {
      process.env.BILLING_MODE = 'mock'
      const mod = await import('./mock-gateway')
      MockGatewayClass = mod.MockPaymentGateway
    })

    afterAll(() => {
      process.env.BILLING_MODE = 'live'
      resetBillingGateways()
    })

    it('should support all major currencies', () => {
      const gateway = new MockGatewayClass()
      expect(gateway.supportedCurrencies).toContain('USD')
      expect(gateway.supportedCurrencies).toContain('EUR')
      expect(gateway.supportedCurrencies).toContain('EGP')
    })

    it('should create a successful checkout', async () => {
      const gateway = new MockGatewayClass()
      const result = await gateway.createCheckout({
        planId: BillingPlan.PRO,
        currency: 'USD',
        email: 'test@test.com',
        platformId: 'platform-1',
        period: 'monthly',
      })
      expect(result.success).toBe(true)
      expect(result.transactionId).toMatch(/^mock_/)
      expect(result.redirectUrl).toContain('/billing/confirm')
    })

    it('should handle webhook events', async () => {
      const gateway = new MockGatewayClass()
      const result = await gateway.handleWebhook(
        { event_type: 'CHECKOUT.ORDER.APPROVED', resource: { custom_id: 'platform-1:pro:monthly' } },
        '',
      )
      expect(result.event).toBe('payment_success')
      expect(result.platformId).toBe('platform-1')
    })

    it('should cancel subscriptions', async () => {
      const gateway = new MockGatewayClass()
      const checkout = await gateway.createCheckout({
        planId: BillingPlan.PRO,
        currency: 'USD',
        email: 'test@test.com',
        platformId: 'platform-1',
        period: 'monthly',
      })
      expect(checkout.transactionId).toBeDefined()
      const cancelled = await gateway.cancelSubscription(checkout.transactionId!)
      expect(cancelled).toBe(true)
    })
  })

  describe('paymentGatewayService', () => {
    it('should return a gateway for supported currencies', () => {
      const svc = paymentGatewayService(mockLog)
      const gateway = svc.getGatewayForCurrency('USD')
      expect(gateway).not.toBeNull()
      expect(gateway!.name).toBe('paypal')
    })

    it('should return null for unsupported currencies', () => {
      const svc = paymentGatewayService(mockLog)
      const gateway = svc.getGatewayForCurrency('XYZ')
      expect(gateway).toBeNull()
    })

    it('should list all gateways in live mode', () => {
      const svc = paymentGatewayService(mockLog)
      const gateways = svc.listGateways()
      expect(gateways.length).toBe(3)
      expect(gateways.map(g => g.name)).toContain('paypal')
      expect(gateways.map(g => g.name)).toContain('paymob')
      expect(gateways.map(g => g.name)).toContain('fawry')
    })

    it('should include mock gateway in mock mode', async () => {
      process.env.BILLING_MODE = 'mock'
      resetBillingGateways()
      const svc = paymentGatewayService(mockLog)
      const gateways = svc.listGateways()
      expect(gateways.length).toBe(4)
      expect(gateways.map(g => g.name)).toContain('mock')
      process.env.BILLING_MODE = 'live'
      resetBillingGateways()
    })

    it('should return pricing for a given currency', () => {
      const svc = paymentGatewayService(mockLog)
      const prices = svc.getPricingForCurrency('USD')
      expect(prices.length).toBeGreaterThanOrEqual(3)
      expect(prices.every(p => p.currency === 'USD')).toBe(true)
    })

    it('should return plan limits', () => {
      const svc = paymentGatewayService(mockLog)
      const limits = svc.getPlanLimits(BillingPlan.PRO)
      expect(limits.workflowsPerMonth).toBe(5000)
    })
  })
})
