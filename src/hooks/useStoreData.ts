"use client";

import { useQuery } from "@tanstack/react-query";
import type {
  Category,
  ContactMessage,
  OrderRecord,
  Product,
  SiteContent,
} from "@/types";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "same-origin" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json as T;
}

export const queryKeys = {
  products: (params?: { category?: string; featured?: boolean; admin?: boolean }) =>
    ["products", params ?? {}] as const,
  product: (slug: string) => ["product", slug] as const,
  categories: (admin?: boolean) => ["categories", { admin: Boolean(admin) }] as const,
  siteContent: ["site-content"] as const,
  orders: ["admin-orders"] as const,
  messages: ["admin-messages"] as const,
};

export function useProducts(
  params?: { category?: string; featured?: boolean; admin?: boolean },
  initialData?: { products: Product[]; isFallback?: boolean }
) {
  const search = new URLSearchParams();
  if (params?.category) search.set("category", params.category);
  if (params?.featured) search.set("featured", "true");
  if (params?.admin) search.set("admin", "true");
  const qs = search.toString();

  return useQuery({
    queryKey: queryKeys.products(params),
    queryFn: () =>
      fetchJson<{ products: Product[]; isFallback?: boolean }>(
        `/api/products${qs ? `?${qs}` : ""}`
      ),
    initialData,
    staleTime: params?.admin ? 15_000 : 60_000,
  });
}

export function useCategories(
  admin = false,
  initialData?: { categories: Category[]; isFallback?: boolean }
) {
  return useQuery({
    queryKey: queryKeys.categories(admin),
    queryFn: () =>
      fetchJson<{ categories: Category[]; isFallback?: boolean }>(
        `/api/categories${admin ? "?admin=true" : ""}`
      ),
    initialData,
    staleTime: admin ? 15_000 : 120_000,
  });
}

export function useSiteContent(options?: { admin?: boolean }) {
  const isAdmin = Boolean(options?.admin);
  return useQuery({
    queryKey: isAdmin ? [...queryKeys.siteContent, "admin"] : queryKeys.siteContent,
    queryFn: async () => {
      const data = await fetchJson<{ content: SiteContent }>(
        isAdmin ? "/api/cms?admin=true" : "/api/cms"
      );
      return data.content;
    },
    staleTime: isAdmin ? 0 : 60_000,
    refetchOnMount: isAdmin ? "always" : true,
  });
}

export function useAdminOrders() {
  return useQuery({
    queryKey: queryKeys.orders,
    queryFn: () => fetchJson<{ orders: OrderRecord[] }>("/api/orders"),
    staleTime: 15_000,
  });
}

export function useAdminMessages() {
  return useQuery({
    queryKey: queryKeys.messages,
    queryFn: () => fetchJson<{ messages: ContactMessage[] }>("/api/messages"),
    staleTime: 15_000,
  });
}
