import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GezginLogo } from "@/components/ui/GezginLogo";

export default function NotFound() {
  return (
    <div className="luxury-silk-bg flex min-h-screen flex-col items-center justify-center px-4 text-center text-ivory-50">
      <GezginLogo size="md" variant="light" />
      <p className="mt-8 text-xs font-semibold tracking-[0.3em] text-gold-400 uppercase">
        404 · Not Found
      </p>
      <h1 className="mt-3 font-display text-3xl tracking-[0.16em] uppercase sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md font-serif text-lg italic text-ivory-200/75">
        The fragrance or page you are seeking could not be located in our atelier.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-sm bg-gold-400 px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:bg-gold-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Return Home
      </Link>
    </div>
  );
}
