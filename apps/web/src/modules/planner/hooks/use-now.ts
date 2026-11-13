import { useEffect, useState } from "react";

import { NOW_TICK_MS } from "../constants";

export function useNow() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), NOW_TICK_MS);
    return () => clearInterval(id);
  }, []);

  return now;
}
