import { useCallback, useRef, useState } from "react";
import type { ReactNode } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { ToastContext } from "./toast";

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; bad?: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify = useCallback((message: string, bad?: boolean) => {
    clearTimeout(timer.current);
    setToast({ message, bad });
    timer.current = setTimeout(() => setToast(null), 5000);
  }, []);
  return (
    <ToastContext value={notify}>
      {children}
      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-4 bottom-6 z-[60] flex justify-center">
        {toast && <p className="flex max-w-lg items-center gap-3 rounded-lg bg-navy px-5 py-3.5 text-white shadow-lg">{toast.bad ? <CircleAlert className="size-5 shrink-0 text-[#ff8a8a]" /> : <CircleCheck className="size-5 shrink-0 text-[#5fd68a]" />}{toast.message}</p>}
      </div>
    </ToastContext>
  );
}
