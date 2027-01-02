"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { motion, useReducedMotion } from "framer-motion"
import { Check } from "lucide-react"

import { motionTokens } from "@/lib/motionTokens"
import { cn } from "@/lib/utils"

const ProgressValueContext = React.createContext<number>(0)

interface ProgressProps extends ProgressPrimitive.Root.Props {
  /** Highlights bar in emerald with completion indicator when reaching 100% */
  showCompletionCheck?: boolean
}

function Progress({
  className,
  children,
  value,
  showCompletionCheck = false,
  ...props
}: ProgressProps) {
  const numericValue =
    typeof value === "number" && Number.isFinite(value)
      ? Math.max(0, Math.min(100, value))
      : 0
  const isComplete = showCompletionCheck && numericValue >= 100

  return (
    <ProgressValueContext.Provider value={numericValue}>
      <ProgressPrimitive.Root
        value={numericValue}
        data-slot="progress"
        data-complete={isComplete ? "true" : undefined}
        className={cn("flex flex-wrap items-center gap-2.5", className)}
        {...props}
      >
        {children}
        {isComplete && (
          <span
            aria-hidden="true"
            className="inline-flex size-4 items-center justify-center rounded-full bg-emerald-600 text-white"
          >
            <Check className="size-3 stroke-[2.75]" />
          </span>
        )}
        <ProgressTrack>
          <ProgressIndicator
            className={isComplete ? "bg-emerald-600" : undefined}
          />
        </ProgressTrack>
      </ProgressPrimitive.Root>
    </ProgressValueContext.Provider>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "relative flex h-1.5 w-full items-center overflow-hidden rounded-full bg-muted",
        className
      )}
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  const percentage = React.useContext(ProgressValueContext)
  const prefersReducedMotion = useReducedMotion()

  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className="relative h-full w-full overflow-hidden bg-transparent"
      {...props}
    >
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ x: `${percentage - 100}%` }}
        transition={
          prefersReducedMotion ? { duration: 0 } : motionTokens.spring.smooth
        }
        className={cn(
          "block h-full w-full rounded-full bg-primary will-change-transform",
          className
        )}
      />
    </ProgressPrimitive.Indicator>
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-sm font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={cn(
        "ml-auto text-sm text-muted-foreground tabular-nums",
        className
      )}
      data-slot="progress-value"
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
