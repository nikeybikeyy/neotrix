import { EntitySchema } from 'typeorm'
import { BaseColumnSchemaPart } from '../../../database/database-common'

export interface MarketplaceReview {
    id: string
    listingId: string
    listingType: string
    userId: string
    userName: string
    rating: number
    content: string
    createdAt: Date
}

export const MarketplaceReviewEntity = new EntitySchema<MarketplaceReview>({
    name: 'marketplace_review',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        listingId: {
            type: String,
        },
        listingType: {
            type: String,
        },
        userId: {
            type: String,
        },
        userName: {
            type: String,
        },
        rating: {
            type: 'int',
        },
        content: {
            type: 'text',
        },
        createdAt: {
            type: 'timestamp with time zone',
            createDate: true,
        },
    },
    indices: [
        {
            name: 'idx_marketplace_review_listing_id',
            columns: ['listingId'],
        },
        {
            name: 'idx_marketplace_review_user_id',
            columns: ['userId'],
        },
    ],
})
