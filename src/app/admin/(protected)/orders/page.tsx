"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/ui/DeleteConfirmModal";
import { ModernSelect } from "@/components/ui/ModernSelect";
import { AdminTableSkeleton } from "@/components/ui/Skeletons";
import { queryKeys, useAdminOrders } from "@/hooks/useStoreData";
import { formatPrice } from "@/lib/utils";
import type { OrderRecord } from "@/types";

const STATUSES: OrderRecord["status"][] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminOrders();
  const orders = data?.orders ?? [];
  const [deleteTarget, setDeleteTarget] = useState<OrderRecord | null>(null);

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: OrderRecord["status"];
    }) => {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update status");
      return json;
    },
    onSuccess: () => {
      toast.success("Order status updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete order");
      return json;
    },
    onSuccess: () => {
      toast.success("Order deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      setDeleteTarget(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase">
          Sales &amp; Concierge
        </p>
        <h1 className="mt-1 font-display text-2xl tracking-[0.14em] text-ivory-50 uppercase">
          Orders Management
        </h1>
      </div>

      <div className="overflow-hidden rounded-sm border border-gold-400/20 bg-navy-950/85">
        {isLoading ? (
          <AdminTableSkeleton rows={5} />
        ) : orders.length === 0 ? (
          <div className="p-12 text-center text-sm text-ivory-200/60">
            No orders received yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gold-400/15 bg-navy-950 text-[11px] font-semibold tracking-[0.18em] text-gold-300 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Order Ref</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Items</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold-400/10">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-gold-300">
                      {order.order_number}
                      <p className="mt-1 font-sans text-[11px] font-normal text-ivory-200/50">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ivory-50">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-ivory-200/65">
                        {order.customer_phone}
                      </p>
                      {order.customer_address && (
                        <p className="mt-0.5 text-xs text-ivory-200/50">
                          {order.customer_address}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-ivory-200/80">
                      {order.items.map((item, idx) => (
                        <div key={idx}>
                          {item.name} ({item.volume}) × {item.quantity}
                        </div>
                      ))}
                    </td>
                    <td className="px-5 py-4 font-display font-semibold text-gold-300">
                      {formatPrice(order.subtotal, order.currency)}
                    </td>
                    <td className="px-5 py-4">
                      <ModernSelect
                        value={order.status}
                        onChange={(val) =>
                          statusMutation.mutate({
                            id: order.id,
                            status: val as OrderRecord["status"],
                          })
                        }
                        options={STATUSES.map((s) => ({
                          value: s,
                          label: s.charAt(0).toUpperCase() + s.slice(1),
                        }))}
                        theme="dark"
                        size="sm"
                        className="w-36"
                      />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(order)}
                        aria-label={`Delete order ${order.order_number}`}
                        className="rounded-sm border border-red-400/25 p-2 text-red-400 transition hover:bg-red-600 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        title="Delete Order Record"
        itemName={deleteTarget?.order_number}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
