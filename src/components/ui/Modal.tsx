"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  maxWidthClass?: string;
  theme?: "dark" | "light";
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = "max-w-lg",
  theme = "dark",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-10 w-full overflow-hidden rounded-sm border shadow-2xl animate-fade-in-up",
          maxWidthClass,
          theme === "dark"
            ? "border-gold-400/25 bg-navy-900 text-ivory-50"
            : "border-ivory-300 bg-ivory-50 text-ink-900"
        )}
      >
        {(title || description) && (
          <div
            className={cn(
              "flex items-start justify-between gap-4 border-b px-6 py-4",
              theme === "dark" ? "border-gold-400/15" : "border-ivory-200"
            )}
          >
            <div>
              {title && (
                <h3 className="font-display text-lg tracking-[0.12em] uppercase">
                  {title}
                </h3>
              )}
              {description && (
                <p
                  className={cn(
                    "mt-1 text-sm",
                    theme === "dark" ? "text-ivory-200/70" : "text-ink-500"
                  )}
                >
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className={cn(
                "rounded-sm p-1.5 transition-colors cursor-pointer",
                theme === "dark"
                  ? "text-ivory-200/70 hover:bg-white/10 hover:text-gold-300"
                  : "text-ink-500 hover:bg-ivory-200 hover:text-ink-900"
              )}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="max-h-[82vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
