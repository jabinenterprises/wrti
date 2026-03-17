import React, { createContext, useContext, useState, useEffect } from "react";

const profileOpts = ["walking", "cycling", "driving"] as const;
export type RouteOptionState = (typeof profileOpts)[number];

const STORED_VALUE = "route_profile";

const DEFAULT_ROUTE_PROFILE = "walking";

interface ProfileContextType {
  routeProfileState: RouteOptionState;
  setRouteOptionState: (v: RouteOptionState) => void;
}

const ProfileContext = createContext<ProfileContextType>({
  routeProfileState: DEFAULT_ROUTE_PROFILE,
  setRouteOptionState: () => {},
});

export const ProfileValueProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [routeProfileState, setRouteOptionState] = useState<RouteOptionState>(
    () => {
      const stored = localStorage.getItem(STORED_VALUE);
      return stored && profileOpts.includes(stored as RouteOptionState)
        ? (stored as RouteOptionState)
        : DEFAULT_ROUTE_PROFILE;
    }
  );

  useEffect(() => {
    localStorage.setItem(STORED_VALUE, routeProfileState);
  }, [routeProfileState]);

  const value = {
    routeProfileState,
    setRouteOptionState,
  };

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
};

export const useRouteProfile = () => useContext(ProfileContext);
