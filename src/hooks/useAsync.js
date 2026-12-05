import { useCallback, useEffect, useState } from 'react';
export function useAsync(fn, deps = []) {
  const [s, setS] = useState({ loading: true });
  const reload = useCallback(() => fn().then((data) => setS({ data })).catch((e) => setS({ error: e.message })), deps);
  useEffect(() => { setS({ loading: true }); reload(); }, [reload]);
  return { ...s, reload };
}
