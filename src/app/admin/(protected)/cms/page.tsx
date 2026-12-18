"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { queryKeys, useSiteContent } from "@/hooks/useStoreData";
import { DEFAULT_SITE_CONTENT } from "@/lib/fallback-data";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/types";

type CmsTab = "hero" | "collection" | "story" | "charity" | "contact";

export default function AdminCmsPage() {
  const queryClient = useQueryClient();
  const { data: content, isLoading } = useSiteContent({ admin: true });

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
      return json as { content: SiteContent };
    },
    onSuccess: (data) => {
      toast.success("Storefront content updated live!");
      if (data?.content) {
        setDraft(data.content);
        queryClient.setQueryData([...queryKeys.siteContent, "admin"], data.content);
        queryClient.setQueryData(queryKeys.siteContent, data.content);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.siteContent });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const tabs: { key: CmsTab; label: string }[] = [
    { key: "hero", label: "Hero Banner" },
    { key: "collection", label: "Collection Header" },
    { key: "story", label: "Brand Showcase" },
    { key: "charity", label: "10% Charity" },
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
        {isLoading && (
          <div className="mb-4 flex items-center gap-2 rounded-sm border border-gold-400/20 bg-navy-900/70 px-3.5 py-2 text-xs text-gold-300">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Loading latest saved content from database...
          </div>
        )}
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
              label="Brand Feature Image"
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

        {tab === "charity" && (
          <div className="space-y-6">
            {/* Enable Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-gold-400/20 bg-navy-900/70 p-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">
                  Show 10% Charity Across Website
                </p>
                <p className="mt-0.5 text-xs text-ivory-200/60">
                  Controls the Home pledge strip, Product Detail note, Cart Drawer note, and WhatsApp message line.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.charity.enabled}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      charity: { ...d.charity, enabled: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 accent-gold-400"
                />
                {draft.charity.enabled ? "Enabled" : "Disabled"}
              </label>
            </div>

            {/* Live Charity Fund Ledger Numbers */}
            <div className="space-y-3 rounded-sm border border-gold-400/25 bg-navy-900/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">
                  Live Charity Fund Amounts (Manual WhatsApp Order Ledger)
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      charity: {
                        ...d.charity,
                        availableFund: Math.max(
                          0,
                          Number(d.charity.totalRaised || 0) -
                            Number(d.charity.totalDonated || 0)
                        ),
                      },
                    }))
                  }
                  className="rounded-sm border border-gold-400/35 px-2.5 py-1 text-[11px] font-semibold text-gold-300 transition hover:bg-gold-400 hover:text-navy-950 cursor-pointer"
                >
                  Auto-calc Available (Raised − Donated)
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                    Charity % per Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={draft.charity.percentage}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        charity: {
                          ...d.charity,
                          percentage: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                    Total Raised (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={draft.charity.totalRaised}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        charity: {
                          ...d.charity,
                          totalRaised: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                    Donated So Far (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={draft.charity.totalDonated}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        charity: {
                          ...d.charity,
                          totalDonated: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                    Available Fund (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={draft.charity.availableFund}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        charity: {
                          ...d.charity,
                          availableFund: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Page Copy */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Program Name
                </label>
                <input
                  type="text"
                  value={draft.charity.programName}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      charity: { ...d.charity, programName: e.target.value },
                    }))
                  }
                  placeholder="GEZGIN Giving"
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Eyebrow Label
                </label>
                <input
                  type="text"
                  value={draft.charity.eyebrow}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      charity: { ...d.charity, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  Last Updated Text
                </label>
                <input
                  type="text"
                  value={draft.charity.lastUpdated}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      charity: { ...d.charity, lastUpdated: e.target.value },
                    }))
                  }
                  placeholder="December 2026"
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Charity Page Heading
              </label>
              <input
                type="text"
                value={draft.charity.heading}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    charity: { ...d.charity, heading: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Short Subtitle
              </label>
              <input
                type="text"
                value={draft.charity.subtitle}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    charity: { ...d.charity, subtitle: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Mission Section Title
              </label>
              <input
                type="text"
                value={draft.charity.missionTitle}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    charity: { ...d.charity, missionTitle: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Mission Story / About Charity
              </label>
              <textarea
                rows={4}
                value={draft.charity.missionBody}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    charity: { ...d.charity, missionBody: e.target.value },
                  }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <ImageUploader
              label="Charity Feature Image"
              hint="Recommended: 1600 × 1100 px"
              value={draft.charity.coverImage}
              onChange={(url) =>
                setDraft((d) => ({
                  ...d,
                  charity: { ...d.charity, coverImage: url },
                }))
              }
              folder="gezgin/cms/charity"
            />

            {/* Donation Updates List */}
            <div className="space-y-4 border-t border-gold-400/15 pt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">
                    Recent Donation Updates / Proof
                  </p>
                  <p className="mt-0.5 text-xs text-ivory-200/55">
                    Add real donation milestones (with optional photos) shown on /charity.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      charity: {
                        ...d.charity,
                        updates: [
                          {
                            id: `charity-${Date.now()}`,
                            title: "",
                            date: new Date().toLocaleDateString("en-IN", {
                              month: "long",
                              year: "numeric",
                            }),
                            amount: 0,
                            note: "",
                            image_url: "",
                          },
                          ...(d.charity.updates || []),
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-sm border border-gold-400/40 bg-gold-400/10 px-3 py-1.5 text-xs font-semibold tracking-[0.12em] text-gold-300 uppercase transition hover:bg-gold-400 hover:text-navy-950 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Update
                </button>
              </div>

              {(draft.charity.updates || []).length === 0 ? (
                <p className="text-xs text-ivory-200/50">
                  No donation updates added yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {(draft.charity.updates || []).map((upd, idx) => (
                    <div
                      key={upd.id}
                      className="space-y-3 rounded-sm border border-gold-400/20 bg-navy-900/70 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold tracking-[0.14em] text-gold-300 uppercase">
                          Update #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              charity: {
                                ...d.charity,
                                updates: d.charity.updates.filter(
                                  (u) => u.id !== upd.id
                                ),
                              },
                            }))
                          }
                          className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={upd.title}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              charity: {
                                ...d.charity,
                                updates: d.charity.updates.map((u) =>
                                  u.id === upd.id
                                    ? { ...u, title: e.target.value }
                                    : u
                                ),
                              },
                            }))
                          }
                          placeholder="Drive Title (e.g. Food Kits)"
                          className="rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={upd.date}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              charity: {
                                ...d.charity,
                                updates: d.charity.updates.map((u) =>
                                  u.id === upd.id
                                    ? { ...u, date: e.target.value }
                                    : u
                                ),
                              },
                            }))
                          }
                          placeholder="Date (e.g. Dec 2026)"
                          className="rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
                        />
                        <input
                          type="number"
                          min="0"
                          value={upd.amount}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              charity: {
                                ...d.charity,
                                updates: d.charity.updates.map((u) =>
                                  u.id === upd.id
                                    ? { ...u, amount: Number(e.target.value) || 0 }
                                    : u
                                ),
                              },
                            }))
                          }
                          placeholder="Amount (₹)"
                          className="rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={upd.note}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            charity: {
                              ...d.charity,
                              updates: d.charity.updates.map((u) =>
                                u.id === upd.id
                                  ? { ...u, note: e.target.value }
                                  : u
                              ),
                            },
                          }))
                        }
                        placeholder="Short note about this charity contribution..."
                        className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
                      />

                      <ImageUploader
                        label="Optional Proof Photo"
                        hint="Recommended: 1200 × 800 px"
                        value={upd.image_url || ""}
                        onChange={(url) =>
                          setDraft((d) => ({
                            ...d,
                            charity: {
                              ...d.charity,
                              updates: d.charity.updates.map((u) =>
                                u.id === upd.id ? { ...u, image_url: url } : u
                              ),
                            },
                          }))
                        }
                        folder="gezgin/cms/charity-updates"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "contact" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                  WhatsApp Order Number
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
                  placeholder="919072777731 (leave empty for default)"
                  className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-ivory-200/50">
                  Used for all Order Now &amp; Cart orders. Defaults to +91 9072777731 if empty.
                </p>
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
                  Support Email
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
                  Store Hours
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
