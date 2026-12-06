import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface MarketplaceListing {
    id: string
    listingType: string
    name: string
    description: string
    shortDescription: string | null
    category: string
    tags: string[]
    authorId: string
    authorName: string
    version: number
    versions: Record<string, any>[]
    rating: number
    ratingCount: number
    reviewCount: number
    installCount: number
    featured: boolean
    pricingTier: string
    config: Record<string, any>
    publishedAt: Date
    updatedAt: Date
    createdAt: Date
}

export const MarketplaceListingEntity = new EntitySchema<MarketplaceListing>({
    name: 'marketplace_listing',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        listingType: {
            type: String,
        },
        name: {
            type: String,
        },
        description: {
            type: 'text',
        },
        shortDescription: {
            type: String,
            nullable: true,
        },
        category: {
            type: String,
        },
        tags: {
            type: 'jsonb',
            default: [],
        },
        authorId: {
            type: String,
        },
        authorName: {
            type: String,
        },
        version: {
            type: 'int',
            default: 1,
        },
        versions: {
            type: 'jsonb',
            default: [],
        },
        rating: {
            type: 'float',
            default: 0,
        },
        ratingCount: {
            type: 'int',
            default: 0,
        },
        reviewCount: {
            type: 'int',
            default: 0,
        },
        installCount: {
            type: 'int',
            default: 0,
        },
        featured: {
            type: Boolean,
            default: false,
        },
        pricingTier: {
            type: String,
            default: 'free',
        },
        config: {
            type: 'jsonb',
            default: {},
        },
        publishedAt: {
            type: 'timestamp with time zone',
        },
        updatedAt: {
            type: 'timestamp with time zone',
            updateDate: true,
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
    },
    indices: [
        {
            name: 'idx_marketplace_listing_type',
            columns: ['listingType'],
        },
        {
            name: 'idx_marketplace_listing_category',
            columns: ['category'],
        },
        {
            name: 'idx_marketplace_listing_featured',
            columns: ['featured'],
        },
    ],
})
