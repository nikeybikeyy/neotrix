import { useState } from 'react'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

import type { ListingType } from '../types'

interface PublishFormProps {
  onSubmit: (data: PublishFormData) => void
  onCancel: () => void
  listingType?: ListingType
}

export interface PublishFormData {
  listingType: ListingType
  name: string
  description: string
  shortDescription: string
  category: string
  tags: string[]
  pricingTier: 'free' | 'paid'
  config: string
}

const LISTING_TYPES: { value: ListingType; label: string }[] = [
  { value: 'agent', label: 'Agent' },
  { value: 'workflow', label: 'Workflow' },
  { value: 'prompt', label: 'Prompt' },
]

const CATEGORIES = [
  'Customer Support',
  'Sales',
  'Marketing',
  'HR',
  'Finance',
  'Development',
  'Communication',
  'Analytics',
  'Design',
  'Productivity',
  'Other',
]

export function PublishForm({
  onSubmit,
  onCancel,
  listingType: initialType,
}: PublishFormProps) {
  const [listingType, setListingType] = useState<ListingType>(
    initialType ?? 'agent',
  )
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [pricingTier, setPricingTier] = useState<'free' | 'paid'>('free')
  const [config, setConfig] = useState('{\n  \n}')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Name is required'
    if (!description.trim()) next.description = 'Description is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    onSubmit({
      listingType,
      name: name.trim(),
      description: description.trim(),
      shortDescription: shortDescription.trim(),
      category,
      tags,
      pricingTier,
      config,
    })
  }

  const handleAddTag = () => {
    const trimmed = tagInput.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
      setTagInput('')
    }
  }

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {LISTING_TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setListingType(t.value)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              listingType === t.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Input
        label="Name"
        required
        placeholder="My Agent"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
      />

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          Description <span className="text-destructive">*</span>
        </label>
        <Textarea
          placeholder="Describe what this listing does..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {errors.description && (
          <p className="text-xs text-destructive">{errors.description}</p>
        )}
      </div>

      <Input
        label="Short Description"
        placeholder="Brief one-liner about your listing"
        value={shortDescription}
        onChange={(e) => setShortDescription(e.target.value)}
      />

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-colors"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          Tags
        </label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="hover:text-destructive transition-colors"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Type a tag and press Enter"
            className="flex-1 h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-colors"
          />
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={handleAddTag}
          >
            Add
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-muted-foreground">
          Pricing Tier
        </span>
        <span
          className={`text-xs font-medium transition-colors ${
            pricingTier === 'free' ? 'text-green-400' : 'text-muted-foreground'
          }`}
        >
          Free
        </span>
        <Switch
          checked={pricingTier === 'paid'}
          onCheckedChange={(checked) =>
            setPricingTier(checked ? 'paid' : 'free')
          }
          size="sm"
        />
        <span
          className={`text-xs font-medium transition-colors ${
            pricingTier === 'paid' ? 'text-teal-400' : 'text-muted-foreground'
          }`}
        >
          Paid
        </span>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          Configuration (JSON)
        </label>
        <textarea
          value={config}
          onChange={(e) => setConfig(e.target.value)}
          className="w-full h-32 rounded-lg border border-input bg-background px-3 py-2 text-xs font-mono outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-colors resize-y"
          spellCheck={false}
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" onClick={handleSubmit}>
          Publish
        </Button>
      </div>
    </div>
  )
}
