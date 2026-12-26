import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

/* Loads data for a page and can load it again after a change. */
export function useData<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const reload = useCallback(() => {
    setLoading(true);
    return api.get<T>(path).then((d) => { setData(d); setError(""); }, (e: Error) => setError(e.message)).finally(() => setLoading(false));
  }, [path]);

  useEffect(() => {
    let live = true;
    api.get<T>(path).then((d) => { if (live) { setData(d); setError(""); } }, (e: Error) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [path]);

  return { data, setData, error, loading, reload };
}
