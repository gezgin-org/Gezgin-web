"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { GezginLogo } from "@/components/ui/GezginLogo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("GEZGIN application error:", error);
  }, [error]);

  return (
    <div className="luxury-silk-bg flex min-h-screen flex-col items-center justify-center px-4 text-center text-ivory-50">
      <GezginLogo size="md" variant="light" />
      <p className="mt-8 text-xs font-semibold tracking-[0.3em] text-gold-400 uppercase">
        Unexpected Error
      </p>
      <h1 className="mt-3 font-display text-2xl tracking-[0.16em] uppercase sm:text-3xl">
        Something Went Wrong
      </h1>
      <p className="mt-3 max-w-md font-serif text-lg italic text-ivory-200/75">
        {error.message || "We encountered a temporary issue loading this page."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex items-center gap-2 rounded-sm bg-gold-400 px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:bg-gold-300 cursor-pointer"
      >
        <RefreshCw className="h-4 w-4" />
        Try Again
      </button>
    </div>
  );
}
