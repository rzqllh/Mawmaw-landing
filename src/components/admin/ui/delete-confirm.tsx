"use client";

import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Trash } from "@phosphor-icons/react";
import { toast } from "sonner";
import { useModalFocus } from "@/hooks/use-modal-focus";

interface DeleteConfirmProps {
  itemTitle: string;
  action: () => Promise<{ success: boolean; error?: string } | void | unknown>;
  onSuccessMessage?: string;
  onErrorMessage?: string;
}

export function DeleteConfirm({itemTitle,action,onSuccessMessage="Data berhasil dihapus",onErrorMessage="Gagal menghapus data"}: DeleteConfirmProps) {
  const [open,setOpen] = useState(false);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState("");
  const titleId = useId(), descriptionId = useId();
  const dialog = useRef<HTMLDivElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const lock = useRef(false);
  const close = () => { if (!lock.current) {setOpen(false);setError("");} };
  useModalFocus(open,dialog,close,cancel);

  async function confirm() {
    if (lock.current) return;
    lock.current=true;
    setPending(true);
    setError("");
    try {
      const result = await action();
      if (result && typeof result === "object" && "success" in result && !(result as {success:boolean}).success) {
        setError((result as {error?:string}).error || onErrorMessage);
        return;
      }
      toast.success(onSuccessMessage);
      setOpen(false);
    } catch { setError(onErrorMessage); }
    finally { lock.current=false;setPending(false); }
  }

  return <>
    <button type="button" onClick={()=>setOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700">
      <Trash aria-hidden="true" className="size-4" /> Hapus
    </button>
    {open && createPortal(
      <div className="fixed inset-0 z-[1000] grid place-items-center bg-forest-950/60 p-4">
        <div role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId}
          ref={dialog} tabIndex={-1} className="w-full max-w-md rounded-xl border border-forest-900/15 bg-surface p-6 text-forest-900 shadow-soft">
          <h2 id={titleId} className="font-serif text-2xl font-semibold">Hapus {itemTitle}?</h2>
          <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-text-secondary">Tindakan ini tidak dapat dibatalkan.</p>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button ref={cancel} type="button" disabled={pending} onClick={close} className="min-h-11 rounded-md border border-forest-900/20 px-4 text-sm disabled:opacity-50">Batal</button>
            <button type="button" onClick={confirm} disabled={pending} className="min-h-11 rounded-md bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60">{pending ? "Menghapus…" : "Hapus"}</button>
          </div>
        </div>
      </div>,document.body)}
  </>;
}
