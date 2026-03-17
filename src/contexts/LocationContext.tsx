// LocationContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type UserLocation = {
  lat: number;
  lng: number;
  accuracy?: number;
  timestamp?: number;
};

type LocationContextType = {
  userLocation: UserLocation | null;
  locationError: string | null;
  isTracking: boolean;
  isLoading: boolean;
  lastUpdated: number | null;
  // control methods
  startTracking: (opts?: PositionOptions, throttleMs?: number) => void;
  stopTracking: () => void;
  getCurrentLocation: (
    options?: PositionOptions
  ) => Promise<UserLocation | null>;
  clearLocation: () => void;
};

const LocationContext = createContext<LocationContextType | undefined>(
  undefined
);

/**
 * LocationProvider
 *
 * Important design choices:
 * - Tracking does NOT start automatically. Call startTracking() (Map page will call it).
 * - startTracking returns void but internally creates a geolocation.watchPosition.
 * - Throttling option (throttleMs) defaults to 500ms to avoid overwhelming updates.
 */
export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const lastEmitRef = useRef<number>(0); // for throttle

  // One-shot getCurrentLocation (keeps existing behaviour, returns Promise)
  const getCurrentLocation = (
    options: PositionOptions = {}
  ): Promise<UserLocation | null> =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        const err = "Geolocation is not supported by this browser.";
        setLocationError(err);
        resolve(null);
        return;
      }

      setIsLoading(true);
      setLocationError(null);

      const defaultOptions: PositionOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      };

      const geolocationOptions = { ...defaultOptions, ...options };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: UserLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          };

          setUserLocation(location);
          setLastUpdated(Date.now());
          setIsLoading(false);
          resolve(location);
        },
        (error) => {
          let errorMessage = "An unknown error occurred.";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = "Location access denied by user.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = "Location information is unavailable.";
              break;
            case error.TIMEOUT:
              errorMessage = "Location request timed out.";
              break;
          }
          setLocationError(errorMessage);
          setIsLoading(false);
          resolve(null);
        },
        geolocationOptions
      );
    });

  // Starts watchPosition; throttleMs controls how often we update state (ms)
  const startTracking = (
    opts: PositionOptions = {},
    throttleMs: number = 500
  ) => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation not supported.");
      return;
    }
    if (isTracking) return;

    setIsTracking(true);
    setIsLoading(true);
    setLocationError(null);

    const defaultOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 1000,
      ...opts,
    };

    const id = navigator.geolocation.watchPosition(
      (pos: GeolocationPosition) => {
        const now = Date.now();
        // throttle updates to `throttleMs` to avoid rapid re-renders
        if (now - lastEmitRef.current < throttleMs) {
          // don't update state - ignore (we still could use raw pos if needed)
          return;
        }
        lastEmitRef.current = now;

        const newLoc: UserLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        };

        setUserLocation(newLoc);
        setLastUpdated(now);
        setIsLoading(false);
      },
      (err: GeolocationPositionError) => {
        let errorMessage =
          err.message || "An unknown geolocation error occurred.";
        setLocationError(errorMessage);
        setIsLoading(false);
      },
      defaultOptions
    );

    watchIdRef.current = id;
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setIsLoading(false);
  };

  const clearLocation = () => {
    stopTracking();
    setUserLocation(null);
    setLocationError(null);
    setLastUpdated(null);
  };

  // Cleanup when provider unmounts
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const value: LocationContextType = {
    userLocation,
    locationError,
    isTracking,
    isLoading,
    lastUpdated,
    startTracking,
    stopTracking,
    getCurrentLocation,
    clearLocation,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocation must be used within LocationProvider");
  return ctx;
};

export default LocationContext;
