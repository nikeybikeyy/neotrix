import { FastifyBaseLogger } from 'fastify'

export interface AgentListing {
  id: string
  name: string
  description: string
  shortDescription: string
  category: string
  tags: string[]
  authorId: string
  authorName: string
  version: number
  versions: { version: number; content: Record<string, unknown>; createdAt: Date; changelog?: string }[]
  rating: { avg: number; count: number }
  reviewCount: number
  installCount: number
  featured: boolean
  publishedAt: Date
  updatedAt: Date
  pricingTier: 'free' | 'paid'
  config: Record<string, unknown>
}

export interface WorkflowListing {
  id: string
  name: string
  description: string
  category: string
  tags: string[]
  authorId: string
  authorName: string
  version: number
  versions: { version: number; content: { nodes: unknown[]; edges: unknown[] }; createdAt: Date; changelog?: string }[]
  rating: { avg: number; count: number }
  reviewCount: number
  installCount: number
  featured: boolean
  publishedAt: Date
  updatedAt: Date
  nodes: unknown[]
  edges: unknown[]
}

export interface PromptListing {
  id: string
  name: string
  description: string
  category: string
  tags: string[]
  authorId: string
  authorName: string
  version: number
  versions: { version: number; content: { promptContent: string; variables: string[] }; createdAt: Date; changelog?: string }[]
  rating: { avg: number; count: number }
  reviewCount: number
  installCount: number
  featured: boolean
  publishedAt: Date
  updatedAt: Date
  promptContent: string
  variables: string[]
}

export interface Review {
  id: string
  listingId: string
  listingType: 'agent' | 'workflow' | 'prompt'
  userId: string
  userName: string
  rating: number
  content: string
  createdAt: Date
}

type ListingType = 'agent' | 'workflow' | 'prompt'

interface Listings {
  agent: Map<string, AgentListing>
  workflow: Map<string, WorkflowListing>
  prompt: Map<string, PromptListing>
}

export class MarketplaceService {
  private listings: Listings = {
    agent: new Map(),
    workflow: new Map(),
    prompt: new Map(),
  }

  private reviews: Map<string, Review[]> = new Map()

  private seeded = false

  constructor(private log: FastifyBaseLogger) {}

  private getStore(type: ListingType): Map<string, any> {
    return this.listings[type]
  }

  private reviewKey(listingType: ListingType, listingId: string): string {
    return `${listingType}:${listingId}`
  }

  async searchListings(
    type: ListingType,
    query: string,
    category?: string,
    tags?: string[],
    sort?: 'rating' | 'newest' | 'installs',
    page = 1,
    limit = 20,
  ): Promise<{ data: any[]; total: number; page: number; limit: number }> {
    const store = this.getStore(type)
    let results = Array.from(store.values())

    if (query) {
      const q = query.toLowerCase()
      results = results.filter(item =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.shortDescription && item.shortDescription.toLowerCase().includes(q)),
      )
    }

    if (category && category !== 'all') {
      results = results.filter(item => item.category === category)
    }

    if (tags && tags.length > 0) {
      results = results.filter(item => tags.some(t => item.tags.includes(t)))
    }

    if (sort === 'rating') {
      results.sort((a, b) => b.rating.avg - a.rating.avg)
    } else if (sort === 'installs') {
      results.sort((a, b) => b.installCount - a.installCount)
    } else {
      results.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    }

    const total = results.length
    const start = (page - 1) * limit
    const data = results.slice(start, start + limit)

    this.log.info({ type, query, category, tags, sort, page, limit, total }, '[Marketplace] searchListings')
    return { data, total, page, limit }
  }

  async getListing(type: ListingType, id: string): Promise<any | null> {
    const store = this.getStore(type)
    const listing = store.get(id) ?? null
    this.log.info({ type, id, found: !!listing }, '[Marketplace] getListing')
    return listing
  }

  async publishListing(type: ListingType, listingData: any): Promise<any> {
    const store = this.getStore(type)
    const id = `mkt_${type}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const now = new Date()

    const base = {
      id,
      ...listingData,
      version: 1,
      versions: [],
      rating: { avg: 0, count: 0 },
      reviewCount: 0,
      installCount: 0,
      featured: false,
      publishedAt: now,
      updatedAt: now,
    }

    if (type === 'agent') {
      base.versions.push({
        version: 1,
        content: { config: listingData.config ?? {} },
        createdAt: now,
      })
    } else if (type === 'workflow') {
      base.versions.push({
        version: 1,
        content: { nodes: listingData.nodes ?? [], edges: listingData.edges ?? [] },
        createdAt: now,
      })
    } else if (type === 'prompt') {
      base.versions.push({
        version: 1,
        content: { promptContent: listingData.promptContent ?? '', variables: listingData.variables ?? [] },
        createdAt: now,
      })
    }

    store.set(id, base)
    this.log.info({ type, id, name: listingData.name }, '[Marketplace] publishListing')
    return base
  }

  async updateListing(type: ListingType, id: string, updates: any): Promise<any | null> {
    const store = this.getStore(type)
    const existing = store.get(id)
    if (!existing) return null

    const now = new Date()
    const newVersion = existing.version + 1

    const versionEntry: any = {
      version: newVersion,
      createdAt: now,
      changelog: updates.changelog,
    }

    if (type === 'agent') {
      versionEntry.content = { config: updates.config ?? existing.config ?? {} }
    } else if (type === 'workflow') {
      versionEntry.content = {
        nodes: updates.nodes ?? existing.nodes ?? [],
        edges: updates.edges ?? existing.edges ?? [],
      }
    } else if (type === 'prompt') {
      versionEntry.content = {
        promptContent: updates.promptContent ?? existing.promptContent ?? '',
        variables: updates.variables ?? existing.variables ?? [],
      }
    }

    const updated = {
      ...existing,
      ...updates,
      version: newVersion,
      versions: [...existing.versions, versionEntry],
      updatedAt: now,
    }

    store.set(id, updated)
    this.log.info({ type, id, newVersion }, '[Marketplace] updateListing')
    return updated
  }

  async getFeaturedListings(type: ListingType): Promise<any[]> {
    const store = this.getStore(type)
    const results = Array.from(store.values())
      .filter(item => item.featured)
      .sort((a, b) => b.rating.avg - a.rating.avg)
    this.log.info({ type, count: results.length }, '[Marketplace] getFeaturedListings')
    return results
  }

  async getCategories(type: ListingType): Promise<string[]> {
    const store = this.getStore(type)
    const categories = new Set(Array.from(store.values()).map(item => item.category))
    const result = Array.from(categories).sort()
    this.log.info({ type, categories: result }, '[Marketplace] getCategories')
    return result
  }

  async addReview(
    listingType: ListingType,
    listingId: string,
    userId: string,
    userName: string,
    rating: number,
    content: string,
  ): Promise<Review> {
    const store = this.getStore(listingType)
    const listing = store.get(listingId)
    if (!listing) throw new Error(`${listingType} listing '${listingId}' not found`)

    const review: Review = {
      id: `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      listingId,
      listingType,
      userId,
      userName,
      rating,
      content,
      createdAt: new Date(),
    }

    const key = this.reviewKey(listingType, listingId)
    const existing = this.reviews.get(key) ?? []
    existing.push(review)
    this.reviews.set(key, existing)

    const allRatings = existing.map(r => r.rating)
    listing.reviewCount = existing.length
    listing.rating = {
      avg: Math.round((allRatings.reduce((a, b) => a + b, 0) / allRatings.length) * 10) / 10,
      count: allRatings.length,
    }
    store.set(listingId, listing)

    this.log.info({ listingType, listingId, userId, rating }, '[Marketplace] addReview')
    return review
  }

  async getReviews(listingType: ListingType, listingId: string): Promise<Review[]> {
    const key = this.reviewKey(listingType, listingId)
    const result = this.reviews.get(key) ?? []
    this.log.info({ listingType, listingId, count: result.length }, '[Marketplace] getReviews')
    return result
  }

  async installListing(listingType: ListingType, listingId: string): Promise<any | null> {
    const store = this.getStore(listingType)
    const listing = store.get(listingId)
    if (!listing) return null
    listing.installCount++
    store.set(listingId, listing)
    this.log.info({ listingType, listingId, installCount: listing.installCount }, '[Marketplace] installListing')
    return listing
  }

  async getVersion(type: ListingType, id: string, versionNum: number): Promise<any | null> {
    const store = this.getStore(type)
    const listing = store.get(id)
    if (!listing) return null
    const version = listing.versions.find((v: any) => v.version === versionNum)
    return version ?? null
  }

  async seedDefaults(): Promise<void> {
    if (this.seeded) return
    this.seeded = true
    this.log.info('[Marketplace] Seeding default data')

    const now = new Date()

    const agentData: AgentListing[] = [
      {
        id: `mkt_agent_seed_1`,
        name: 'Customer Support Agent',
        description: 'An AI-powered customer support agent that handles inquiries, resolves common issues, and escalates complex problems to human agents. Supports multi-channel deployment with context-aware responses.',
        shortDescription: 'AI-powered customer support automation with multi-channel support',
        category: 'Customer Support',
        tags: ['support', 'customer-service', 'chatbot', 'automation'],
        authorId: 'neotrix',
        authorName: 'NeoTrix',
        version: 2,
        versions: [
          { version: 1, content: { config: { model: 'gpt-4', temperature: 0.3, maxTokens: 2048, channels: ['chat', 'email'] } }, createdAt: new Date(now.getTime() - 86400000 * 14) },
          { version: 2, content: { config: { model: 'gpt-4', temperature: 0.3, maxTokens: 4096, channels: ['chat', 'email', 'slack'], knowledgeBase: true, sentimentAnalysis: true } }, createdAt: new Date(now.getTime() - 86400000 * 2), changelog: 'Added Slack channel support and sentiment analysis' },
        ],
        rating: { avg: 4.7, count: 156 },
        reviewCount: 78,
        installCount: 1234,
        featured: true,
        publishedAt: new Date(now.getTime() - 86400000 * 30),
        updatedAt: new Date(now.getTime() - 86400000 * 2),
        pricingTier: 'free',
        config: {
          model: 'gpt-4',
          temperature: 0.3,
          maxTokens: 4096,
          channels: ['chat', 'email', 'slack'],
          knowledgeBase: true,
          sentimentAnalysis: true,
        },
      },
      {
        id: `mkt_agent_seed_2`,
        name: 'Sales Qualification Agent',
        description: 'Intelligent sales qualification agent that engages leads, captures qualification criteria, schedules demos, and integrates with your CRM. Built to accelerate lead conversion.',
        shortDescription: 'Automate lead qualification and demo scheduling',
        category: 'Sales',
        tags: ['sales', 'leads', 'crm', 'qualification'],
        authorId: 'neotrix',
        authorName: 'NeoTrix',
        version: 1,
        versions: [
          { version: 1, content: { config: { model: 'gpt-3.5-turbo', temperature: 0.4, maxTokens: 2048, crmIntegration: 'hubspot', scoringModel: 'bant' } }, createdAt: new Date(now.getTime() - 86400000 * 10) },
        ],
        rating: { avg: 4.5, count: 89 },
        reviewCount: 42,
        installCount: 876,
        featured: true,
        publishedAt: new Date(now.getTime() - 86400000 * 20),
        updatedAt: new Date(now.getTime() - 86400000 * 3),
        pricingTier: 'paid',
        config: {
          model: 'gpt-3.5-turbo',
          temperature: 0.4,
          maxTokens: 2048,
          crmIntegration: 'hubspot',
          scoringModel: 'bant',
        },
      },
      {
        id: `mkt_agent_seed_3`,
        name: 'Marketing Content Generator',
        description: 'Generate on-brand marketing content including blog posts, social media updates, email campaigns, and ad copy. Learns your brand voice and style guidelines.',
        shortDescription: 'Create on-brand marketing content at scale',
        category: 'Marketing',
        tags: ['marketing', 'content', 'social-media', 'email'],
        authorId: 'neotrix',
        authorName: 'NeoTrix',
        version: 1,
        versions: [
          { version: 1, content: { config: { model: 'gpt-4', temperature: 0.7, maxTokens: 4096, brandVoice: 'professional', contentTypes: ['blog', 'social', 'email', 'ad'] } }, createdAt: new Date(now.getTime() - 86400000 * 5) },
        ],
        rating: { avg: 4.3, count: 210 },
        reviewCount: 95,
        installCount: 2100,
        featured: false,
        publishedAt: new Date(now.getTime() - 86400000 * 15),
        updatedAt: new Date(now.getTime() - 86400000 * 1),
        pricingTier: 'free',
        config: {
          model: 'gpt-4',
          temperature: 0.7,
          maxTokens: 4096,
          brandVoice: 'professional',
          contentTypes: ['blog', 'social', 'email', 'ad'],
        },
      },
    ]

    const workflowData: WorkflowListing[] = [
      {
        id: `mkt_workflow_seed_1`,
        name: 'New Employee Onboarding',
        description: 'Automated onboarding workflow that provisions accounts, assigns training materials, schedules orientation sessions, and notifies team members.',
        category: 'HR',
        tags: ['hr', 'onboarding', 'automation', 'employee'],
        authorId: 'neotrix',
        authorName: 'NeoTrix',
        version: 1,
        versions: [
          { version: 1, content: { nodes: [{ id: 'n1', type: 'trigger', config: { event: 'employee.created' } }], edges: [] }, createdAt: new Date(now.getTime() - 86400000 * 25) },
        ],
        rating: { avg: 4.8, count: 67 },
        reviewCount: 31,
        installCount: 543,
        featured: true,
        publishedAt: new Date(now.getTime() - 86400000 * 35),
        updatedAt: new Date(now.getTime() - 86400000 * 5),
        nodes: [{ id: 'n1', type: 'trigger', config: { event: 'employee.created' } }],
        edges: [],
      },
      {
        id: `mkt_workflow_seed_2`,
        name: 'Invoice Processing Pipeline',
        description: 'End-to-end invoice processing workflow that extracts data, validates against PO, routes for approval, and triggers payment.',
        category: 'Finance',
        tags: ['finance', 'invoicing', 'approval', 'automation'],
        authorId: 'neotrix',
        authorName: 'NeoTrix',
        version: 1,
        versions: [
          { version: 1, content: { nodes: [{ id: 'n1', type: 'trigger', config: { source: 'email' } }], edges: [] }, createdAt: new Date(now.getTime() - 86400000 * 12) },
        ],
        rating: { avg: 4.2, count: 45 },
        reviewCount: 20,
        installCount: 321,
        featured: false,
        publishedAt: new Date(now.getTime() - 86400000 * 22),
        updatedAt: new Date(now.getTime() - 86400000 * 4),
        nodes: [{ id: 'n1', type: 'trigger', config: { source: 'email' } }],
        edges: [],
      },
    ]

    const promptData: PromptListing[] = [
      {
        id: `mkt_prompt_seed_1`,
        name: 'Professional Email Responder',
        description: 'A versatile prompt template for generating professional email responses across various business contexts.',
        category: 'Communication',
        tags: ['email', 'professional', 'communication', 'template'],
        authorId: 'neotrix',
        authorName: 'NeoTrix',
        version: 2,
        versions: [
          { version: 1, content: { promptContent: 'Write a professional email response to the following: {{input}}. Tone should be {{tone}}.', variables: ['input', 'tone'] }, createdAt: new Date(now.getTime() - 86400000 * 20) },
          { version: 2, content: { promptContent: 'Write a professional email response to the following: {{input}}. Tone should be {{tone}}. Context: {{context}}. Important points to address: {{points}}.', variables: ['input', 'tone', 'context', 'points'] }, createdAt: new Date(now.getTime() - 86400000 * 1), changelog: 'Added context and key points variables' },
        ],
        rating: { avg: 4.6, count: 134 },
        reviewCount: 62,
        installCount: 3450,
        featured: true,
        publishedAt: new Date(now.getTime() - 86400000 * 30),
        updatedAt: new Date(now.getTime() - 86400000 * 1),
        promptContent: 'Write a professional email response to the following: {{input}}. Tone should be {{tone}}. Context: {{context}}. Important points to address: {{points}}.',
        variables: ['input', 'tone', 'context', 'points'],
      },
      {
        id: `mkt_prompt_seed_2`,
        name: 'Code Review Assistant',
        description: 'Prompt template for automated code review analysis with best practice recommendations.',
        category: 'Development',
        tags: ['code', 'review', 'development', 'best-practices'],
        authorId: 'neotrix',
        authorName: 'NeoTrix',
        version: 1,
        versions: [
          { version: 1, content: { promptContent: 'Review the following code for bugs, security issues, and best practices. Language: {{language}}. Code:\n```\n{{code}}\n```\nFocus areas: {{focusAreas}}.', variables: ['language', 'code', 'focusAreas'] }, createdAt: new Date(now.getTime() - 86400000 * 8) },
        ],
        rating: { avg: 4.4, count: 98 },
        reviewCount: 44,
        installCount: 1876,
        featured: false,
        publishedAt: new Date(now.getTime() - 86400000 * 18),
        updatedAt: new Date(now.getTime() - 86400000 * 8),
        promptContent: 'Review the following code for bugs, security issues, and best practices. Language: {{language}}. Code:\n```\n{{code}}\n```\nFocus areas: {{focusAreas}}.',
        variables: ['language', 'code', 'focusAreas'],
      },
      {
        id: `mkt_prompt_seed_3`,
        name: 'Social Media Content Creator',
        description: 'Generate engaging social media posts optimized for different platforms with proper hashtags.',
        category: 'Marketing',
        tags: ['social-media', 'content', 'marketing', 'hashtags'],
        authorId: 'neotrix',
        authorName: 'NeoTrix',
        version: 1,
        versions: [
          { version: 1, content: { promptContent: 'Create a {{platform}} social media post about {{topic}}. Target audience: {{audience}}. Key message: {{message}}. Include {{count}} hashtags. Tone: {{tone}}.', variables: ['platform', 'topic', 'audience', 'message', 'count', 'tone'] }, createdAt: new Date(now.getTime() - 86400000 * 6) },
        ],
        rating: { avg: 4.1, count: 73 },
        reviewCount: 35,
        installCount: 1567,
        featured: false,
        publishedAt: new Date(now.getTime() - 86400000 * 16),
        updatedAt: new Date(now.getTime() - 86400000 * 6),
        promptContent: 'Create a {{platform}} social media post about {{topic}}. Target audience: {{audience}}. Key message: {{message}}. Include {{count}} hashtags. Tone: {{tone}}.',
        variables: ['platform', 'topic', 'audience', 'message', 'count', 'tone'],
      },
    ]

    agentData.forEach(a => this.listings.agent.set(a.id, a))
    workflowData.forEach(w => this.listings.workflow.set(w.id, w))
    promptData.forEach(p => this.listings.prompt.set(p.id, p))

    this.log.info('[Marketplace] Seeded default data completed')
  }
}

export const marketplaceService = (log: FastifyBaseLogger) => new MarketplaceService(log)
