import { useCallback, useEffect, useState } from "react";
import { RegionContext } from "./region-context.js";

const STORAGE_KEY = "viewing-region";
const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;

function readSavedRegion() {
  try {
    const savedRegion = localStorage.getItem(STORAGE_KEY);
    return savedRegion && COUNTRY_CODE_PATTERN.test(savedRegion) ? savedRegion : null;
  } catch {
    return null;
  }
}

export function RegionProvider({ children }) {
  const [region, setRegionState] = useState(() => {
    const savedRegion = readSavedRegion();
    return savedRegion ?? (import.meta.env.DEV ? "UZ" : null);
  });
  const [isDetecting, setIsDetecting] = useState(
    () => !readSavedRegion() && !import.meta.env.DEV
  );
  const [detectionFailed, setDetectionFailed] = useState(false);

  useEffect(() => {
    if (region || import.meta.env.DEV) return undefined;
    let active = true;

    fetch("/api/region", { headers: { Accept: "application/json" } })
      .then(async (response) => {
        if (!response.ok) throw new Error("Region lookup failed.");
        return response.json();
      })
      .then(({ countryCode }) => {
        if (!active) return;
        if (typeof countryCode === "string" && COUNTRY_CODE_PATTERN.test(countryCode)) {
          setRegionState(countryCode);
        } else {
          setDetectionFailed(true);
        }
      })
      .catch((error) => {
        console.error("-[Region]-Unable to detect visitor region:", error);
        if (active) setDetectionFailed(true);
      })
      .finally(() => {
        if (active) setIsDetecting(false);
      });

    return () => {
      active = false;
    };
  }, [region]);

  const setRegion = useCallback((countryCode) => {
    if (typeof countryCode !== "string" || !COUNTRY_CODE_PATTERN.test(countryCode)) {
      throw new Error("Choose a valid two-letter country code.");
    }

    setRegionState(countryCode);
    setIsDetecting(false);
    setDetectionFailed(false);
    try {
      localStorage.setItem(STORAGE_KEY, countryCode);
    } catch (error) {
      console.error("-[Region]-Unable to save selected region:", error);
    }
  }, []);

  return (
    <RegionContext.Provider value={{ region, setRegion, isDetecting, detectionFailed }}>
      {children}
    </RegionContext.Provider>
  );
}
