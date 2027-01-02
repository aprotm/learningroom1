"use client";

import * as React from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";

import { motionTokens } from "@/lib/motionTokens";
import { cn } from "@/lib/utils";

export interface SegmentedTabItem<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  disabled?: boolean;
}

export interface SegmentedTabsProps<T extends string = string> {
  items: ReadonlyArray<SegmentedTabItem<T>>;
  value: T;
  onValueChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
}

/**
 * UIArc-inspired segmented tabs with shared-layout spring pill indicator,
 * full ARIA tablist keyboard navigation (ArrowLeft/ArrowRight/Home/End),
 * and reduced-motion support.
 */
export function SegmentedTabs<T extends string = string>({
  items,
  value,
  onValueChange,
  ariaLabel,
  className,
  size = "md",
  fullWidth = true,
}: SegmentedTabsProps<T>) {
  const groupId = React.useId();
  const prefersReducedMotion = useReducedMotion();
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);

    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(index);
    let targetIndex: number | null = null;

    if (event.key === "ArrowRight") {
      targetIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (event.key === "ArrowLeft") {
      targetIndex =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
    } else if (event.key === "Home") {
      targetIndex = enabledIndices[0];
    } else if (event.key === "End") {
      targetIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIndex !== null) {
      event.preventDefault();
      const targetItem = items[targetIndex];
      if (targetItem && !targetItem.disabled) {
        onValueChange(targetItem.value);
        tabRefs.current[targetIndex]?.focus();
      }
    }
  };

  return (
    <LayoutGroup id={`segmented-tabs-${groupId}`}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          "relative inline-flex items-center rounded-lg bg-slate-200/75 p-1 dark:bg-slate-800/80",
          fullWidth && "grid w-full",
          className
        )}
        style={
          fullWidth
            ? { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }
            : undefined
        }
      >
        {items.map((item, idx) => {
          const isActive = item.value === value;
          const Icon = item.icon;
          return (
            <button
              key={item.value}
              ref={(node) => {
                tabRefs.current[idx] = node;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              disabled={item.disabled}
              onClick={() => !item.disabled && onValueChange(item.value)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-md font-semibold select-none transition-colors duration-150 outline-none cursor-pointer",
                "focus-visible:ring-2 focus-visible:ring-slate-900/25 dark:focus-visible:ring-slate-100/30",
                "disabled:pointer-events-none disabled:opacity-45",
                size === "sm"
                  ? "min-h-[32px] px-2.5 py-1 text-xs"
                  : "min-h-[36px] px-3 py-1.5 text-xs",
                isActive
                  ? "text-slate-900 dark:text-slate-50"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="segmented-tabs-pill"
                  aria-hidden="true"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : motionTokens.spring.morph
                  }
                  className="absolute inset-0 -z-10 rounded-md border border-slate-200/90 bg-white shadow-xs dark:border-slate-600/80 dark:bg-slate-700"
                />
              )}
              {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">{item.label}</span>
              {item.badge !== undefined && (
                <span className="ml-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-slate-700 dark:bg-slate-600 dark:text-slate-200">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
