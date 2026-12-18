import type { Metadata } from "next";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactFormClient } from "@/components/store/ContactFormClient";
import { fetchSiteContent } from "@/lib/data";
import { resolveWhatsAppNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact GEZGIN Perfumes for fragrance guidance, orders, and store inquiries.",
};

export const revalidate = 60;

export default async function ContactPage() {
  const { contact } = await fetchSiteContent();
  const cleanWa = resolveWhatsAppNumber(contact.whatsappNumber);
  const directWhatsAppHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    "Hello GEZGIN, I would like assistance with your fragrance collection."
  )}`;

  return (
    <>
      <section className="luxury-silk-bg pt-32 pb-16 text-center text-ivory-50 sm:pt-36 sm:pb-20">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-xs font-semibold tracking-[0.3em] text-gold-400 uppercase">
            Get In Touch
          </p>
          <h1 className="mt-3 font-display text-3xl font-normal tracking-[0.2em] uppercase sm:text-5xl">
            Contact Us
          </h1>
          <div className="mx-auto my-5 h-px w-28 gold-hairline" />
          <p className="font-serif text-lg italic text-ivory-200/80 sm:text-xl">
            Personal fragrance consultations and direct order care.
          </p>
        </div>
      </section>

      <section className="bg-ivory-100 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          {/* Left Info */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-sm border border-gold-400/25 bg-navy-950 p-8 text-ivory-50 shadow-xl">
              <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase">
                GEZGIN Store
              </p>
              <h2 className="mt-2 font-display text-2xl tracking-[0.12em] uppercase">
                Visit or Reach Out
              </h2>

              <ul className="mt-7 space-y-5 text-sm text-ivory-200/80">
                <li className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">
                      Boutique Address
                    </p>
                    <p className="mt-1">{contact.address}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">
                      Direct Line
                    </p>
                    <p className="mt-1">{contact.phone}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">
                      Email
                    </p>
                    <p className="mt-1">{contact.email}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">
                      Store Hours
                    </p>
                    <p className="mt-1">{contact.hours}</p>
                  </div>
                </li>
              </ul>

              <a
                href={directWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-sm bg-gold-400 px-5 py-3.5 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:bg-gold-300"
              >
                Order Now · Chat on WhatsApp
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>
        </div>
      </section>
    </>
  );
}
