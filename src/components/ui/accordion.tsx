"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { motionTokens } from "@/lib/motionTokens";
import { cn } from "@/lib/utils";

export interface AccordionItemData {
  id: string;
  title: React.ReactNode;
  content: React.ReactNode;
  meta?: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: ReadonlyArray<AccordionItemData>;
  type?: "single" | "multiple";
  defaultOpenIds?: string[];
  className?: string;
  size?: "md" | "lg";
}

/**
 * UIArc-inspired accessible accordion with smooth spring height reveal
 * (zero overshoot), 180-degree rotating chevron, and reduced-motion support.
 */
export function Accordion({
  items,
  type = "single",
  defaultOpenIds = [],
  className,
  size = "md",
}: AccordionProps) {
  const baseId = React.useId();
  const prefersReducedMotion = useReducedMotion();
  const [openIds, setOpenIds] = React.useState<string[]>(defaultOpenIds);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (isOpen) return prev.filter((item) => item !== id);
      return type === "single" ? [id] : [...prev, id];
    });
  };

  return (
    <div
      className={cn(
        "divide-y divide-border rounded-xl border border-border bg-card text-card-foreground",
        className
      )}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const triggerId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id} data-state={isOpen ? "open" : "closed"}>
            <button
              id={triggerId}
              type="button"
              disabled={item.disabled}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => !item.disabled && toggleItem(item.id)}
              className={cn(
                "flex w-full items-center justify-between gap-3 text-left font-semibold transition-colors outline-none cursor-pointer",
                "hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50",
                "disabled:pointer-events-none disabled:opacity-50",
                size === "lg" ? "px-5 py-4 text-base" : "px-4 py-3 text-sm"
              )}
            >
              <span className="flex-1 text-foreground">{item.title}</span>
              {item.meta && (
                <span className="shrink-0 text-xs font-medium text-muted-foreground">
                  {item.meta}
                </span>
              )}
              <motion.span
                aria-hidden="true"
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : motionTokens.spring.press
                }
                className={cn(
                  "shrink-0 transition-colors",
                  isOpen ? "text-primary" : "text-muted-foreground"
                )}
              >
                <ChevronDown className="h-4 w-4" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, height: "auto" }
                      : { opacity: 0, height: 0 }
                  }
                  animate={{ opacity: 1, height: "auto" }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0, height: 0 }
                      : { opacity: 0, height: 0 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : motionTokens.spring.smooth
                  }
                  className="overflow-hidden"
                >
                  <div
                    className={cn(
                      "text-muted-foreground leading-relaxed",
                      size === "lg"
                        ? "px-5 pb-4 pt-0.5 text-sm"
                        : "px-4 pb-3.5 pt-0.5 text-sm"
                    )}
                  >
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
