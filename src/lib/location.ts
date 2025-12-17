export type CoarseLocation =
  | { method: "postal"; value: string }
  | { method: "geolocation"; value: { lat: number; lng: number } }
  | { method: "ip" };

const POSTAL_STORAGE_KEY = "call-manager:postal";

export const getCachedPostal = () => {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(POSTAL_STORAGE_KEY);
};

export const setCachedPostal = (postal: string) => {
  if (typeof window === "undefined") {
    return;
  }
  if (postal.trim().length === 0) {
    window.localStorage.removeItem(POSTAL_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(POSTAL_STORAGE_KEY, postal.trim());
};

export async function getCoarseLocation(): Promise<CoarseLocation> {
  if (typeof window === "undefined") {
    return { method: "ip" };
  }

  const cachedPostal = getCachedPostal();
  if (cachedPostal) {
    return { method: "postal", value: cachedPostal };
  }

  if ("permissions" in navigator && "geolocation" in navigator) {
    try {
      const status = await (navigator as any).permissions.query({ name: "geolocation" });
      if (status.state === "granted" || status.state === "prompt") {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 5000,
              maximumAge: 60000,
            });
          });

          return {
            method: "geolocation",
            value: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            },
          };
        } catch (error) {
          console.warn("geolocation lookup failed", error);
        }
      }
    } catch (error) {
      console.warn("geolocation permission check failed", error);
    }
  }

  return { method: "ip" };
}

export const hasGeolocationSupport = () => typeof window !== "undefined" && "geolocation" in navigator;
