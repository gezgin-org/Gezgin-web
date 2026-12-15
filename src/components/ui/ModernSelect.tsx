"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface ModernSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  theme?: "light" | "dark";
  size?: "sm" | "md";
  className?: string;
  align?: "left" | "right";
}

export function ModernSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  label,
  theme = "light",
  size = "md",
  className,
  align = "left",
}: ModernSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const isDark = theme === "dark";

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {label && (
        <span
          className={cn(
            "mb-1.5 block text-xs font-semibold tracking-[0.14em] uppercase",
            isDark ? "text-gold-300" : "text-ink-700"
          )}
        >
          {label}
        </span>
      )}

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border text-left transition cursor-pointer focus:outline-none",
          size === "sm" ? "px-3 py-1.5 text-xs" : "px-3.5 py-2.5 text-sm",
          isDark
            ? "border-gold-400/25 bg-navy-950 text-ivory-50 hover:border-gold-400/60 focus:border-gold-400"
            : "border-[#DDD4C6] bg-white text-[#17202A] hover:border-[#C8A052] focus:border-[#C8A052]",
          open && (isDark ? "border-gold-400 ring-1 ring-gold-400/30" : "border-[#C8A052] ring-1 ring-[#D9B66C]/35")
        )}
      >
        <span className="truncate font-medium">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-200",
            isDark ? "text-gold-400" : "text-[#7A7368]",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className={cn(
            "absolute z-40 mt-1.5 max-h-64 min-w-full overflow-y-auto rounded-xl border p-1.5 shadow-xl animate-fade-in-up",
            align === "right" ? "right-0" : "left-0",
            isDark
              ? "border-gold-400/25 bg-navy-950 text-ivory-50 shadow-black/50"
              : "border-[#E5DDD0] bg-[#FCF9F4] text-[#17202A] shadow-[#101D2A]/12"
          )}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition cursor-pointer sm:text-sm",
                    active
                      ? isDark
                        ? "bg-gold-400/20 text-gold-300"
                        : "bg-[#101D2A] text-[#F7F3EA]"
                      : isDark
                        ? "text-ivory-100/85 hover:bg-white/10"
                        : "text-[#2B2723] hover:bg-[#EFE9DF]"
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && (
                    <Check
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        isDark ? "text-gold-400" : "text-[#D9B66C]"
                      )}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
