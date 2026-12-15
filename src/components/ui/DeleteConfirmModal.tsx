"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

interface DeleteConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  itemName?: string;
  description?: string;
  isDeleting?: boolean;
}

export function DeleteConfirmModal({
  open,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  itemName,
  description,
  isDeleting = false,
}: DeleteConfirmModalProps) {
  return (
    <Modal open={open} onClose={isDeleting ? () => {} : onClose} maxWidthClass="max-w-md" theme="dark">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-400/30 bg-red-500/15 text-red-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="font-display text-lg tracking-[0.12em] text-ivory-50 uppercase">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ivory-200/75">
          {description || (
            <>
              Are you sure you want to permanently delete{" "}
              {itemName ? (
                <span className="font-semibold text-gold-300">&ldquo;{itemName}&rdquo;</span>
              ) : (
                "this item"
              )}
              ? This action cannot be undone.
            </>
          )}
        </p>

        <div className="mt-6 flex w-full items-center justify-center gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="flex-1 rounded-sm border border-gold-400/25 px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory-100 uppercase transition hover:border-gold-400/50 hover:bg-white/5 disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-red-600 px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase transition hover:bg-red-500 disabled:opacity-60 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
