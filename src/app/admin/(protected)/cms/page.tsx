"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { queryKeys, useSiteContent } from "@/hooks/useStoreData";
import { DEFAULT_SITE_CONTENT } from "@/lib/fallback-data";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/types";

type CmsTab = "hero" | "collection" | "story" | "contact";

export default function AdminCmsPage() {
  const queryClient = useQueryClient();
  const { data: content } = useSiteContent(DEFAULT_SITE_CONTENT);

  const [tab, setTab] = useState<CmsTab>("hero");
  const [draft, setDraft] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  useEffect(() => {
    if (content) setDraft(content);
  }, [content]);

  const saveMutation = useMutation({
    mutationFn: async (key: CmsTab) => {
      const res = await fetch("/api/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value: draft[key] }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save CMS section");
      return json;
    },
    onSuccess: () => {
      toast.success("Storefront content updated live!");
      queryClient.invalidateQueries({ queryKey: queryKeys.siteContent });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const tabs: { key: CmsTab; label: string }[] = [
    { key: "hero", label: "Hero Banner" },
    { key: "collection", label: "Collection Header" },
    { key: "story", label: "Brand Showcase" },
    { key: "contact", label: "Contact & Store Settings" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase">
          Content Management System
        </p>
        <h1 className="mt-1 font-display text-2xl tracking-[0.14em] text-ivory-50 uppercase">
          Site Content CMS
        </h1>
        <p className="mt-1 text-sm text-ivory-200/60">
          Edit every storefront headline, story block, image, and WhatsApp order setting from here.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gold-400/15 pb-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "rounded-sm px-4 py-2 text-xs font-semibold tracking-[0.16em] uppercase transition cursor-pointer",
              tab === t.key
                ? "bg-gold-400 text-navy-950"
                : "border border-gold-400/20 text-ivory-200/75 hover:border-gold-400/50 hover:text-ivory-50"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Editor Card */}
      <div className="rounded-sm border border-gold-400/20 bg-navy-950/85 p-6">
        {tab === "hero" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Headline Line 1
                </label>
                <input
                  type="text"
                  value={draft.hero.titleLine1}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      hero: { ...d.hero, titleLine1: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Headline Line 2
                </label>
                <input
                  type="text"
                  value={draft.hero.titleLine2}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      hero: { ...d.hero, titleLine2: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Gold Highlight Word
                </label>
                <input
                  type="text"
                  value={draft.hero.titleHighlight}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      hero: { ...d.hero, titleHighlight: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Italic Subtitle
                </label>
                <input
                  type="text"
                  value={draft.hero.subtitle}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      hero: { ...d.hero, subtitle: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Button Text
                </label>
                <input
                  type="text"
                  value={draft.hero.ctaText}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      hero: { ...d.hero, ctaText: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 pt-2 lg:grid-cols-2">
              <ImageUploader
                label="Desktop Full Background Image"
                hint="Recommended: 1920 × 820 px (21:9)"
                value={draft.hero.desktopBgImage || draft.hero.heroImage || ""}
                onChange={(url) =>
                  setDraft((d) => ({
                    ...d,
                    hero: { ...d.hero, desktopBgImage: url, heroImage: url },
                  }))
                }
                folder="gezgin/cms/hero-desktop"
              />
              <ImageUploader
                label="Mobile Full Background Image"
                hint="Recommended: 1080 × 1920 px (9:16)"
                value={draft.hero.mobileBgImage || ""}
                onChange={(url) =>
                  setDraft((d) => ({
                    ...d,
                    hero: { ...d.hero, mobileBgImage: url },
                  }))
                }
                folder="gezgin/cms/hero-mobile"
              />
            </div>
          </div>
        )}

        {tab === "collection" && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Eyebrow Label
              </label>
              <input
                type="text"
                value={draft.collection.eyebrow}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    collection: { ...d.collection, eyebrow: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Section Heading
              </label>
              <input
                type="text"
                value={draft.collection.heading}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    collection: { ...d.collection, heading: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Italic Subtitle
              </label>
              <input
                type="text"
                value={draft.collection.subtitle}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    collection: { ...d.collection, subtitle: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
          </div>
        )}

        {tab === "story" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Eyebrow
                </label>
                <input
                  type="text"
                  value={draft.story.eyebrow}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      story: { ...d.story, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Heading
                </label>
                <input
                  type="text"
                  value={draft.story.heading}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      story: { ...d.story, heading: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Lead Paragraph
              </label>
              <textarea
                rows={2}
                value={draft.story.lead}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    story: { ...d.story, lead: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Story Paragraph 1
                </label>
                <textarea
                  rows={4}
                  value={draft.story.body1}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      story: { ...d.story, body1: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Story Paragraph 2
                </label>
                <textarea
                  rows={4}
                  value={draft.story.body2}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      story: { ...d.story, body2: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Signature Quote
                </label>
                <input
                  type="text"
                  value={draft.story.quote}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      story: { ...d.story, quote: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Quote Attribution
                </label>
                <input
                  type="text"
                  value={draft.story.quoteAuthor}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      story: { ...d.story, quoteAuthor: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <ImageUploader
              label="Atelier Feature Image"
              hint="Recommended: 1600 × 1100 px"
              value={draft.story.atelierImage}
              onChange={(url) =>
                setDraft((d) => ({
                  ...d,
                  story: { ...d.story, atelierImage: url },
                }))
              }
              folder="gezgin/cms"
            />
          </div>
        )}

        {tab === "contact" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  WhatsApp Order Number (digits only)
                </label>
                <input
                  type="text"
                  value={draft.contact.whatsappNumber}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, whatsappNumber: e.target.value },
                    }))
                  }
                  placeholder="919876543210"
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Currency Symbol
                </label>
                <input
                  type="text"
                  value={draft.contact.currencySymbol}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, currencySymbol: e.target.value },
                    }))
                  }
                  placeholder="₹"
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Concierge Email
                </label>
                <input
                  type="email"
                  value={draft.contact.email}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, email: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Display Phone
                </label>
                <input
                  type="text"
                  value={draft.contact.phone}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, phone: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Atelier Hours
                </label>
                <input
                  type="text"
                  value={draft.contact.hours}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, hours: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Boutique Address
              </label>
              <input
                type="text"
                value={draft.contact.address}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    contact: { ...d.contact, address: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                value={draft.contact.announcementText}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    contact: { ...d.contact, announcementText: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Footer Brand Note
              </label>
              <textarea
                rows={2}
                value={draft.contact.footerNote}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    contact: { ...d.contact, footerNote: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end border-t border-gold-400/15 pt-5">
          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate(tab)}
            className="inline-flex items-center gap-2 rounded-sm bg-gold-400 px-6 py-3 text-xs font-semibold tracking-[0.18em] text-navy-950 uppercase transition hover:bg-gold-300 disabled:opacity-60 cursor-pointer"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save {tabs.find((t) => t.key === tab)?.label}
          </button>
        </div>
      </div>
    </div>
  );
}
