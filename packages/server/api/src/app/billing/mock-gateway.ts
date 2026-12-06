import { BillingPlan, type PaymentGateway, type PaymentResult } from './payment-gateway.service'

export class MockPaymentGateway implements PaymentGateway {
  name = 'mock'
  supportedCurrencies = ['USD', 'EGP', 'SAR', 'AED', 'EUR', 'GBP']

  private subscriptions = new Map<string, { platformId: string; planId: BillingPlan; period: 'monthly' | 'yearly'; trialEnd?: Date }>()

  async createCheckout(params: {
    planId: BillingPlan
    currency: string
    email: string
    platformId: string
    period: 'monthly' | 'yearly'
  }): Promise<PaymentResult> {
    const txnId = `mock_${Date.now()}_${params.platformId}`
    this.subscriptions.set(txnId, {
      platformId: params.platformId,
      planId: params.planId,
      period: params.period,
      trialEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    })
    return { success: true, transactionId: txnId, redirectUrl: `/billing/confirm?txn=${txnId}` }
  }

  async handleWebhook(payload: unknown, _signature: string) {
    const data = payload as { event_type?: string; resource?: { custom_id?: string } }
    const customId = data.resource?.custom_id ?? ''
    const [platformId] = customId.split(':')
    if (data.event_type === 'CHECKOUT.ORDER.APPROVED' || data.event_type === 'PAYMENT.SALE.COMPLETED') {
      return { event: 'payment_success' as const, platformId, planId: BillingPlan.PRO }
    }
    return { event: 'payment_failed' as const, platformId }
  }

  async cancelSubscription(subscriptionId: string): Promise<boolean> {
    const sub = this.subscriptions.get(subscriptionId)
    if (!sub) return false
    this.subscriptions.delete(subscriptionId)
    return true
  }

  getSubscription(subscriptionId: string) {
    return this.subscriptions.get(subscriptionId)
  }
}
