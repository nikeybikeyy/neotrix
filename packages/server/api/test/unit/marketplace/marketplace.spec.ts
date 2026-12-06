import { marketplaceService } from '../../../src/app/marketplace/marketplace.service'

describe('MarketplaceService', () => {
    let mockLog: any
    let marketplace: ReturnType<typeof marketplaceService>

    beforeEach(() => {
        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        marketplace = marketplaceService(mockLog)
    })

    describe('seedDefaults', () => {
        it('should seed default data on first access', async () => {
            await marketplace.seedDefaults()
            const agents = await marketplace.searchListings('agent', '')
            expect(agents.total).toBe(3)
            const workflows = await marketplace.searchListings('workflow', '')
            expect(workflows.total).toBe(2)
            const prompts = await marketplace.searchListings('prompt', '')
            expect(prompts.total).toBe(3)
        })

        it('should not seed twice', async () => {
            await marketplace.seedDefaults()
            await marketplace.seedDefaults()
            const agents = await marketplace.searchListings('agent', '')
            expect(agents.total).toBe(3)
            expect(mockLog.info).toHaveBeenCalledWith('[Marketplace] Seeded default data completed')
        })
    })

    describe('searchListings', () => {
        beforeEach(async () => {
            await marketplace.seedDefaults()
        })

        it('should search by type', async () => {
            const result = await marketplace.searchListings('agent', '')
            expect(result.data.every((item: any) => item.id.startsWith('mkt_agent'))).toBe(true)
        })

        it('should search with query filter', async () => {
            const result = await marketplace.searchListings('agent', 'support')
            expect(result.data.length).toBeGreaterThan(0)
            expect(result.data.every((item: any) =>
                item.name.toLowerCase().includes('support') ||
                item.description.toLowerCase().includes('support'),
            )).toBe(true)
        })

        it('should search with category filter', async () => {
            const result = await marketplace.searchListings('agent', '', 'Sales')
            expect(result.data.length).toBeGreaterThan(0)
            expect(result.data.every((item: any) => item.category === 'Sales')).toBe(true)
        })

        it('should return empty for non-matching query', async () => {
            const result = await marketplace.searchListings('agent', 'zzzznotfound')
            expect(result.total).toBe(0)
            expect(result.data).toEqual([])
        })

        it('should support pagination', async () => {
            const page1 = await marketplace.searchListings('agent', '', undefined, undefined, 'newest', 1, 2)
            expect(page1.data).toHaveLength(2)
            expect(page1.total).toBe(3)
            expect(page1.page).toBe(1)
            expect(page1.limit).toBe(2)

            const page2 = await marketplace.searchListings('agent', '', undefined, undefined, 'newest', 2, 2)
            expect(page2.data).toHaveLength(1)
        })

        it('should sort by rating', async () => {
            const result = await marketplace.searchListings('agent', '', undefined, undefined, 'rating')
            for (let i = 1; i < result.data.length; i++) {
                expect(result.data[i].rating.avg).toBeLessThanOrEqual(result.data[i - 1].rating.avg)
            }
        })

        it('should sort by installs', async () => {
            const result = await marketplace.searchListings('agent', '', undefined, undefined, 'installs')
            for (let i = 1; i < result.data.length; i++) {
                expect(result.data[i].installCount).toBeLessThanOrEqual(result.data[i - 1].installCount)
            }
        })
    })

    describe('getFeaturedListings', () => {
        beforeEach(async () => {
            await marketplace.seedDefaults()
        })

        it('should return featured listings', async () => {
            const featured = await marketplace.getFeaturedListings('agent')
            expect(featured.length).toBeGreaterThan(0)
            expect(featured.every((item: any) => item.featured)).toBe(true)
        })
    })

    describe('getListing', () => {
        beforeEach(async () => {
            await marketplace.seedDefaults()
        })

        it('should get listing detail', async () => {
            const listing = await marketplace.getListing('agent', 'mkt_agent_seed_1')
            expect(listing).not.toBeNull()
            expect(listing.name).toBe('Customer Support Agent')
            expect(listing.rating.avg).toBe(4.7)
        })

        it('should return null for non-existent listing', async () => {
            const listing = await marketplace.getListing('agent', 'no-such')
            expect(listing).toBeNull()
        })
    })

    describe('publishListing', () => {
        it('should publish a new agent listing', async () => {
            const listing = await marketplace.publishListing('agent', {
                name: 'My Agent',
                description: 'A test agent',
                shortDescription: 'Test agent',
                category: 'Custom',
                tags: ['test'],
                authorId: 'user-1',
                authorName: 'Test User',
                config: { model: 'gpt-4' },
                pricingTier: 'free',
            })

            expect(listing.id).toMatch(/^mkt_agent_/)
            expect(listing.version).toBe(1)
            expect(listing.featured).toBe(false)
            expect(listing.rating).toEqual({ avg: 0, count: 0 })
        })

        it('should publish a new workflow listing', async () => {
            const listing = await marketplace.publishListing('workflow', {
                name: 'Test Workflow',
                description: 'A test',
                category: 'Custom',
                tags: [],
                authorId: 'u1',
                authorName: 'U1',
                nodes: [{ id: 'n1', type: 'trigger', config: {} }],
                edges: [],
            })
            expect(listing.id).toMatch(/^mkt_workflow_/)
            expect(listing.versions).toHaveLength(1)
        })

        it('should publish a new prompt listing', async () => {
            const listing = await marketplace.publishListing('prompt', {
                name: 'Test Prompt',
                description: 'A test prompt',
                category: 'Custom',
                tags: [],
                authorId: 'u1',
                authorName: 'U1',
                promptContent: 'Hello {{name}}',
                variables: ['name'],
            })
            expect(listing.id).toMatch(/^mkt_prompt_/)
            expect(listing.variables).toEqual(['name'])
        })
    })

    describe('updateListing', () => {
        beforeEach(async () => {
            await marketplace.seedDefaults()
        })

        it('should update a listing and bump version', async () => {
            const updated = await marketplace.updateListing('agent', 'mkt_agent_seed_1', {
                name: 'Updated Agent',
                config: { model: 'gpt-4o' },
            })

            expect(updated.version).toBe(3)
            expect(updated.name).toBe('Updated Agent')
            expect(updated.versions).toHaveLength(3)
        })

        it('should return null for non-existent listing', async () => {
            const result = await marketplace.updateListing('agent', 'no-such', { name: 'Test' })
            expect(result).toBeNull()
        })
    })

    describe('reviews', () => {
        beforeEach(async () => {
            await marketplace.seedDefaults()
        })

        it('should add a review to a listing', async () => {
            const review = await marketplace.addReview('agent', 'mkt_agent_seed_1', 'user-1', 'Alice', 5, 'Great agent!')

            expect(review.id).toMatch(/^rev_/)
            expect(review.rating).toBe(5)
            expect(review.content).toBe('Great agent!')
        })

        it('should update listing rating after review', async () => {
            await marketplace.addReview('agent', 'mkt_agent_seed_1', 'u1', 'Alice', 5, 'Love it')
            await marketplace.addReview('agent', 'mkt_agent_seed_1', 'u2', 'Bob', 3, 'OK')

            const listing = await marketplace.getListing('agent', 'mkt_agent_seed_1')
            expect(listing.reviewCount).toBe(2)
            expect(listing.rating.avg).toBe(4)
        })

        it('should throw for non-existent listing', async () => {
            await expect(marketplace.addReview('agent', 'no-such', 'u1', 'Alice', 5, 'bad'))
                .rejects.toThrow("agent listing 'no-such' not found")
        })

        it('should get reviews for a listing', async () => {
            await marketplace.addReview('agent', 'mkt_agent_seed_1', 'u1', 'Alice', 5, 'Great')
            const reviews = await marketplace.getReviews('agent', 'mkt_agent_seed_1')
            expect(reviews).toHaveLength(1)
        })

        it('should return empty for listing with no reviews', async () => {
            const reviews = await marketplace.getReviews('agent', 'mkt_agent_seed_2')
            expect(reviews).toEqual([])
        })
    })

    describe('installListing', () => {
        beforeEach(async () => {
            await marketplace.seedDefaults()
        })

        it('should increment install count', async () => {
            const before = await marketplace.getListing('agent', 'mkt_agent_seed_1')
            const prevCount = before.installCount

            const listing = await marketplace.installListing('agent', 'mkt_agent_seed_1')
            expect(listing.installCount).toBe(prevCount + 1)
        })

        it('should return null for non-existent listing', async () => {
            const result = await marketplace.installListing('agent', 'no-such')
            expect(result).toBeNull()
        })
    })

    describe('version management', () => {
        beforeEach(async () => {
            await marketplace.seedDefaults()
        })

        it('should get version history', async () => {
            const listing = await marketplace.getListing('agent', 'mkt_agent_seed_1')
            expect(listing.versions).toHaveLength(2)
        })

        it('should get specific version', async () => {
            const version = await marketplace.getVersion('agent', 'mkt_agent_seed_1', 1)
            expect(version).not.toBeNull()
            expect(version.version).toBe(1)
        })

        it('should return null for non-existent version', async () => {
            const version = await marketplace.getVersion('agent', 'mkt_agent_seed_1', 999)
            expect(version).toBeNull()
        })

        it('should return null for non-existent listing in getVersion', async () => {
            const version = await marketplace.getVersion('agent', 'no-such', 1)
            expect(version).toBeNull()
        })
    })

    describe('getCategories', () => {
        beforeEach(async () => {
            await marketplace.seedDefaults()
        })

        it('should return categories for a type', async () => {
            const categories = await marketplace.getCategories('agent')
            expect(categories).toContain('Customer Support')
            expect(categories).toContain('Sales')
            expect(categories).toContain('Marketing')
        })
    })
})
