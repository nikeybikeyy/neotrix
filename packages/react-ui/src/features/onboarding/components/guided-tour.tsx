import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, SkipForward, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface TourStepDef {
  elementSelector: string
  title: string
  description: string
  position: 'top' | 'bottom' | 'left' | 'right'
}

interface GuidedTourProps {
  steps: TourStepDef[]
  onComplete: () => void
  onSkip: () => void
}

export function GuidedTour({ steps, onComplete, onSkip }: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  const step = useMemo(() => steps[currentStep], [steps, currentStep])

  const updateTargetRect = useCallback(() => {
    if (!step) return
    const el = document.querySelector(step.elementSelector)
    if (el) {
      setTargetRect(el.getBoundingClientRect())
    } else {
      setTargetRect(null)
    }
  }, [step])

  useEffect(() => {
    updateTargetRect()
    const observer = new ResizeObserver(updateTargetRect)
    const el = step ? document.querySelector(step.elementSelector) : null
    if (el) observer.observe(el)
    window.addEventListener('scroll', updateTargetRect, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateTargetRect, true)
    }
  }, [step, updateTargetRect])

  const handleNext = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1)
    } else {
      onComplete()
    }
  }, [currentStep, steps.length, onComplete])

  const handlePrevious = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }, [currentStep])

  const handleSkip = useCallback(() => {
    onSkip()
  }, [onSkip])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip()
      } else if (e.key === 'ArrowRight') {
        handleNext()
      } else if (e.key === 'ArrowLeft') {
        handlePrevious()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleNext, handlePrevious, handleSkip])

  const tooltipStyle = useMemo((): React.CSSProperties => {
    if (!targetRect) return { visibility: 'hidden' }
    const gap = 16
    const tooltipWidth = 300
    const tooltipHeight = 160

    switch (step.position) {
      case 'top':
        return {
          left: targetRect.left + targetRect.width / 2 - tooltipWidth / 2,
          top: targetRect.top - tooltipHeight - gap,
        }
      case 'bottom':
        return {
          left: targetRect.left + targetRect.width / 2 - tooltipWidth / 2,
          top: targetRect.bottom + gap,
        }
      case 'left':
        return {
          left: targetRect.left - tooltipWidth - gap,
          top: targetRect.top + targetRect.height / 2 - tooltipHeight / 2,
        }
      case 'right':
        return {
          left: targetRect.right + gap,
          top: targetRect.top + targetRect.height / 2 - tooltipHeight / 2,
        }
    }
  }, [targetRect, step])

  const spotlightStyle = useMemo((): React.CSSProperties => {
    if (!targetRect) return { display: 'none' }
    return {
      left: targetRect.left - 8,
      top: targetRect.top - 8,
      width: targetRect.width + 16,
      height: targetRect.height + 16,
    }
  }, [targetRect])

  const arrowStyle = useMemo((): React.CSSProperties => {
    if (!targetRect || !tooltipRef.current) return {}
    const gap = 16
    const arrowSize = 8
    switch (step.position) {
      case 'top':
        return {
          left: targetRect.left + targetRect.width / 2 - arrowSize,
          top: targetRect.top - gap - arrowSize,
          borderLeft: `${arrowSize}px solid transparent`,
          borderRight: `${arrowSize}px solid transparent`,
          borderTop: `${arrowSize}px solid hsl(var(--secondary))`,
        }
      case 'bottom':
        return {
          left: targetRect.left + targetRect.width / 2 - arrowSize,
          top: targetRect.bottom + gap,
          borderLeft: `${arrowSize}px solid transparent`,
          borderRight: `${arrowSize}px solid transparent`,
          borderBottom: `${arrowSize}px solid hsl(var(--secondary))`,
        }
      case 'left':
        return {
          left: targetRect.left - gap - arrowSize,
          top: targetRect.top + targetRect.height / 2 - arrowSize,
          borderTop: `${arrowSize}px solid transparent`,
          borderBottom: `${arrowSize}px solid transparent`,
          borderLeft: `${arrowSize}px solid hsl(var(--secondary))`,
        }
      case 'right':
        return {
          left: targetRect.right + gap,
          top: targetRect.top + targetRect.height / 2 - arrowSize,
          borderTop: `${arrowSize}px solid transparent`,
          borderBottom: `${arrowSize}px solid transparent`,
          borderRight: `${arrowSize}px solid hsl(var(--secondary))`,
        }
    }
  }, [targetRect, step])

  if (!step) return null

  return createPortal(
    <div ref={overlayRef} className="fixed inset-0 z-[9999]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />

      <svg className="absolute inset-0 size-full">
        <defs>
          <mask id="guided-tour-mask">
            <rect width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left - 8}
                y={targetRect.top - 8}
                width={targetRect.width + 16}
                height={targetRect.height + 16}
                fill="black"
                rx={12}
              />
            )}
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="black" mask="url(#guided-tour-mask)" opacity="0.6" />
      </svg>

      {targetRect && (
        <div
          className="absolute rounded-xl border-2 border-primary shadow-[0_0_0_4px_rgba(124,58,237,0.15)] transition-all duration-300"
          style={spotlightStyle}
        />
      )}

      <div
        className={cn(
          'absolute z-10 w-[300px] animate-fade-in rounded-xl border border-border/50 bg-card p-4 shadow-2xl',
        )}
        style={tooltipStyle}
        ref={tooltipRef}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            {currentStep + 1} of {steps.length}
          </span>
          <button
            type="button"
            onClick={handleSkip}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <h3 className="mb-1 text-sm font-semibold">{step.title}</h3>
        <p className="mb-4 text-xs leading-relaxed text-muted-foreground">{step.description}</p>
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="xs"
            disabled={currentStep === 0}
            icon={<ChevronLeft className="h-3.5 w-3.5" />}
            onClick={handlePrevious}
          >
            Prev
          </Button>
          <Button variant="ghost" size="xs" icon={<SkipForward className="h-3.5 w-3.5" />} onClick={handleSkip}>
            Skip
          </Button>
          <Button
            variant="primary"
            size="xs"
            iconRight={<ChevronRight className="h-3.5 w-3.5" />}
            onClick={handleNext}
          >
            {currentStep < steps.length - 1 ? 'Next' : 'Finish'}
          </Button>
        </div>
      </div>

      {targetRect && (
        <div
          className="absolute z-10 h-0 w-0 animate-fade-in"
          style={arrowStyle}
        />
      )}
    </div>,
    document.body,
  )
}
