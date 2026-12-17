import { useEffect, useState } from "react";
import {
  loadAirportCatalog,
  type AirportCatalog,
} from "./airports";

export interface AirportCatalogState {
  catalog: AirportCatalog | null;
  failed: boolean;
}

export function useAirportCatalog(enabled = true): AirportCatalogState {
  const [catalog, setCatalog] = useState<AirportCatalog | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let active = true;
    loadAirportCatalog()
      .then((next) => {
        if (active) {
          setCatalog(next);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, [enabled]);

  return { catalog, failed };
}
