import { useEffect, useState } from 'react';

export function useElapsedTime(startIso?: string, endIso?: string): number {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!startIso || endIso) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [startIso, endIso]);

  if (!startIso) return 0;
  const end = endIso ? Date.parse(endIso) : now;
  return Math.max(0, end - Date.parse(startIso));
}
