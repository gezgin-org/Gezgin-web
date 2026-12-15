import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import { QueryProvider } from "@/providers/QueryProvider";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GEZGIN — Essence of Elegance | Luxury Perfumes",
    template: "%s | GEZGIN Perfumes",
  },
  description:
    "The art of leaving an impression. Discover GEZGIN small-batch luxury Extraits de Parfum — Razmir, Halmia, and Gezel.",
  keywords: ["GEZGIN", "luxury perfume", "extrait de parfum", "Razmir", "Halmia", "Gezel", "oud perfume"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cinzel.variable} ${cormorant.variable} ${jakarta.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen antialiased">
        <QueryProvider>
          <CartProvider>
            {children}
            <Toaster
              position="bottom-right"
              richColors
              toastOptions={{
                style: {
                  background: "#071528",
                  color: "#F5F1E9",
                  border: "1px solid rgba(216, 181, 108, 0.35)",
                  fontFamily: "var(--font-jakarta)",
                },
              }}
            />
          </CartProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
