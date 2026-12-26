"use client";

import React from "react";
import { Dialog } from "@base-ui/react/dialog";

export type AccessibleDialogVariant = "modal" | "sheet" | "fullscreen";

interface AccessibleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  variant?: AccessibleDialogVariant;
  maxWidthClassName?: string;
  panelClassName?: string;
  backdropClassName?: string;
  srOnlyTitle?: string;
  disableDismiss?: boolean;
}

/**
 * Reusable accessible dialog/sheet primitive backed by @base-ui/react/dialog.
 * Provides focus trapping, Escape dismissal, backdrop click dismissal, focus
 * restoration, aria-modal, and ARIA title labelling out of the box.
 */
export function AccessibleDialog({
  open,
  onOpenChange,
  children,
  variant = "modal",
  maxWidthClassName = "max-w-lg",
  panelClassName = "",
  backdropClassName = "",
  srOnlyTitle,
  disableDismiss = false,
}: AccessibleDialogProps) {
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && disableDismiss) {
      return;
    }
    onOpenChange(nextOpen);
  };

  const viewportClasses =
    variant === "sheet"
      ? "fixed inset-0 z-50 flex flex-col justify-end md:hidden"
      : variant === "fullscreen"
      ? "fixed inset-0 z-50 flex flex-col justify-between p-4"
      : "fixed inset-0 z-50 overflow-y-auto flex min-h-screen items-center justify-center p-3 sm:p-5";

  const defaultPanelClasses =
    variant === "sheet"
      ? "relative w-full bg-white rounded-t-3xl shadow-2xl border-t border-slate-200 max-h-[85vh] flex flex-col overflow-hidden"
      : variant === "fullscreen"
      ? "relative w-full h-full flex flex-col items-center justify-between outline-none"
      : `relative w-full ${maxWidthClassName} bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-h-[92vh]`;

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange} disablePointerDismissal={disableDismiss}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className={`fixed inset-0 z-50 transition-opacity duration-150 ${
            variant === "fullscreen"
              ? "bg-slate-950/90 backdrop-blur-md"
              : "bg-slate-900/60 backdrop-blur-xs"
          } ${backdropClassName}`}
        />
        <Dialog.Viewport className={viewportClasses}>
          <Dialog.Popup className={`${defaultPanelClasses} ${panelClassName}`}>
            {srOnlyTitle && (
              <Dialog.Title className="sr-only">{srOnlyTitle}</Dialog.Title>
            )}
            {children}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const AccessibleDialogTitle = Dialog.Title;
export const AccessibleDialogDescription = Dialog.Description;
export const AccessibleDialogClose = Dialog.Close;
