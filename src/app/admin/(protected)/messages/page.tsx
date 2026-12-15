"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, MailOpen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/ui/DeleteConfirmModal";
import { AdminTableSkeleton } from "@/components/ui/Skeletons";
import { queryKeys, useAdminMessages } from "@/hooks/useStoreData";
import type { ContactMessage } from "@/types";

export default function AdminMessagesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useAdminMessages();
  const messages = data?.messages ?? [];
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const toggleReadMutation = useMutation({
    mutationFn: async ({ id, is_read }: { id: string; is_read: boolean }) => {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_read }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update message");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.messages });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete message");
      return json;
    },
    onSuccess: () => {
      toast.success("Message deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.messages });
      setDeleteTarget(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase">
          Concierge Inbox
        </p>
        <h1 className="mt-1 font-display text-2xl tracking-[0.14em] text-ivory-50 uppercase">
          Customer Inquiries
        </h1>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <div className="rounded-sm border border-gold-400/20 bg-navy-950/85">
            <AdminTableSkeleton rows={4} />
          </div>
        ) : messages.length === 0 ? (
          <div className="rounded-sm border border-gold-400/20 bg-navy-950/85 p-12 text-center text-sm text-ivory-200/60">
            No customer messages yet.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-sm border p-5 transition ${
                msg.is_read
                  ? "border-gold-400/15 bg-navy-950/60"
                  : "border-gold-400/45 bg-navy-950"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="font-display text-sm font-semibold tracking-[0.12em] text-ivory-50">
                      {msg.name}
                    </p>
                    {!msg.is_read && (
                      <span className="rounded-sm bg-gold-400 px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] text-navy-950 uppercase">
                        New
                      </span>
                    )}
                    <span className="text-xs text-gold-300">{msg.subject}</span>
                  </div>
                  <p className="mt-1 text-xs text-ivory-200/60">
                    {msg.email} {msg.phone ? `· ${msg.phone}` : ""} ·{" "}
                    {new Date(msg.created_at).toLocaleString()}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ivory-100/90">
                    {msg.message}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      toggleReadMutation.mutate({
                        id: msg.id,
                        is_read: !msg.is_read,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-sm border border-gold-400/25 px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-gold-300 uppercase hover:bg-gold-400 hover:text-navy-950 cursor-pointer"
                  >
                    {msg.is_read ? (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        Unread
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    aria-label="Delete message"
                    className="rounded-sm border border-red-400/25 p-2 text-red-400 transition hover:bg-red-600 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        title="Delete Inquiry"
        itemName={deleteTarget?.name}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
