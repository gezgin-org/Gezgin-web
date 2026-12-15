"use client";

import Link from "next/link";
import {
  ArrowRight,
  FileEdit,
  FolderTree,
  Mail,
  Package,
  ShoppingBag,
} from "lucide-react";
import {
  useAdminMessages,
  useAdminOrders,
  useCategories,
  useProducts,
} from "@/hooks/useStoreData";
import { formatPrice } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { data: prodData } = useProducts({ admin: true });
  const { data: catData } = useCategories(true);
  const { data: orderData } = useAdminOrders();
  const { data: msgData } = useAdminMessages();

  const products = prodData?.products ?? [];
  const categories = catData?.categories ?? [];
  const orders = orderData?.orders ?? [];
  const messages = msgData?.messages ?? [];
  const unreadMessages = messages.filter((m) => !m.is_read).length;

  const stats = [
    {
      label: "Total Fragrances",
      value: products.length,
      href: "/admin/products",
      icon: Package,
    },
    {
      label: "Categories",
      value: categories.length,
      href: "/admin/categories",
      icon: FolderTree,
    },
    {
      label: "Orders Logged",
      value: orders.length,
      href: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      label: "Unread Inquiries",
      value: unreadMessages,
      href: "/admin/messages",
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase">
          Overview
        </p>
        <h1 className="mt-1 font-display text-2xl tracking-[0.14em] text-ivory-50 uppercase sm:text-3xl">
          Atelier Dashboard
        </h1>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-sm border border-gold-400/20 bg-navy-950/80 p-6 transition hover:border-gold-400/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-[0.18em] text-ivory-200/65 uppercase">
                  {stat.label}
                </span>
                <Icon className="h-5 w-5 text-gold-400" />
              </div>
              <p className="mt-4 font-display text-3xl font-semibold text-ivory-50">
                {stat.value}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] tracking-[0.14em] text-gold-300/80 uppercase group-hover:text-gold-300">
                Manage <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-sm border border-gold-400/20 bg-navy-950/80 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base tracking-[0.18em] text-gold-300 uppercase">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs tracking-[0.14em] text-ivory-200/70 uppercase hover:text-gold-300"
            >
              View All →
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="mt-6 text-sm text-ivory-200/55">
              No orders logged yet. Orders submitted via &ldquo;Order Now&rdquo; will
              appear here.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-gold-400/10">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-ivory-50">
                      {order.customer_name}{" "}
                      <span className="ml-2 text-xs text-gold-300">
                        {order.order_number}
                      </span>
                    </p>
                    <p className="text-xs text-ivory-200/55">
                      {order.customer_phone} · {order.items.length} item(s)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display font-semibold text-gold-300">
                      {formatPrice(order.subtotal, order.currency)}
                    </p>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-ivory-200/60">
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-sm border border-gold-400/20 bg-navy-950/80 p-6">
          <h2 className="font-display text-base tracking-[0.18em] text-gold-300 uppercase">
            Quick Management
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href="/admin/products"
              className="flex items-center gap-3 rounded-sm border border-gold-400/20 bg-navy-900/70 p-4 transition hover:border-gold-400"
            >
              <Package className="h-5 w-5 text-gold-400" />
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase">
                  Products CRUD
                </p>
                <p className="text-[11px] text-ivory-200/55">
                  Add, edit &amp; delete perfumes
                </p>
              </div>
            </Link>

            <Link
              href="/admin/categories"
              className="flex items-center gap-3 rounded-sm border border-gold-400/20 bg-navy-900/70 p-4 transition hover:border-gold-400"
            >
              <FolderTree className="h-5 w-5 text-gold-400" />
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase">
                  Categories CRUD
                </p>
                <p className="text-[11px] text-ivory-200/55">
                  Organize fragrance families
                </p>
              </div>
            </Link>

            <Link
              href="/admin/cms"
              className="flex items-center gap-3 rounded-sm border border-gold-400/20 bg-navy-900/70 p-4 transition hover:border-gold-400 sm:col-span-2"
            >
              <FileEdit className="h-5 w-5 text-gold-400" />
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase">
                  Site Content CMS
                </p>
                <p className="text-[11px] text-ivory-200/55">
                  Edit hero headlines, Our Story, WhatsApp number, and store details
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
