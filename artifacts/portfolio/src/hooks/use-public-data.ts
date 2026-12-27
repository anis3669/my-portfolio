import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export function usePublicData<T>(path: string, fallback: T): T {
  const [data, setData] = useState<T>(fallback);

  useEffect(() => {
    let active = true;

    api
      .get<T | null>(path)
      .then((result) => {
        if (active) setData(result ?? fallback);
      })
      .catch((error: unknown) => {
        if (active) {
          console.error(`Unable to load ${path}; using fallback content.`, error);
        }
      });

    return () => {
      active = false;
    };
  }, [path, fallback]);

  return data;
}
