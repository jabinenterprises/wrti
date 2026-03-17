import React, { useState, useEffect, useContext, createContext } from "react";

// type Location = {
//   lat: number;
//   lng: number;
// };

type UserLocation = {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
};

type LocationContextType = {
  userLocation: UserLocation | null;
  locationError: string | null;
  isLoading: boolean;
  lastUpdated: number | null;
  getCurrentLocation: () => Promise<UserLocation | null>;
  clearLocation: () => void;
  refreshLocation: () => void;
};

const LocationContext = createContext<LocationContextType>({
  userLocation: null,
  locationError: null,
  isLoading: false,
  lastUpdated: Date.now(),
  getCurrentLocation: async () => null,
  clearLocation: () => {},
  refreshLocation: () => {},
});

// export const useLocation = () => useContext(LocationContext);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const getCurrentLocation = (options = {}): Promise<UserLocation | null> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const err = "Geolocation is not supported by this browser.";
        setLocationError(err);
        resolve(null);
        return;
      }

      setIsLoading(true);
      setLocationError(null);

      const defaultOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      };

      const geolocationOptions = { ...defaultOptions, ...options };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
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
          let errorMessage;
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
            default:
              errorMessage = "An unknown error occurred.";
          }

          setLocationError(errorMessage);
          setIsLoading(false);
          resolve(null);
          reject(new Error(errorMessage));
        },
        geolocationOptions
      );

      // return () => navigator.geolocation.clearWatch(wattchLoc);

      // navigator.permissions.query({ name: "geolocation" }).then((result) => {
      //   console.log("Geolocation result: ", result);
      //   if (result.state === "prompt") {
      //     console.log("state is prompt");
      //     // alert(
      //     //   "Location access was denied. Please enable it manually in your browser settings."
      //     // );
      //   }
      // });
    });
  };

  // clear location
  const clearLocation = () => {
    setUserLocation(null);
    setLocationError(null);
    setLastUpdated(null);
  };

  const refreshLocation = () => {
    setIsLoading(true);
    getCurrentLocation().then((location) => {
      if (location) {
        setUserLocation(location);
        setLocationError(null);
        // console.log("location refresh is executing...");
      } else {
        alert("Please enable location permissions in your browser settings.");
        // console.log("refresh is executing...");
      }
      setIsLoading(false);
    });
  };

  useEffect(() => {
    refreshLocation();
  }, []);

  const value = {
    userLocation,
    locationError,
    isLoading,
    lastUpdated,
    getCurrentLocation,
    clearLocation,
    refreshLocation,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
};

export default LocationContext;
