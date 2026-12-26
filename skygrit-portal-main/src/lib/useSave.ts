import { useState } from "react";

/* Runs a save, shows a busy state, and keeps the error message if it fails. */
export function useSave() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(work: () => Promise<unknown>) {
    setBusy(true); setError("");
    try { await work(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  return { busy, error, save };
}
