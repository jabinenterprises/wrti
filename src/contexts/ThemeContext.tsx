import React, { createContext, useContext, useState, useEffect } from "react";

const lightOpts = ["dawn", "day", "dusk", "night"] as const;
export type LightState = (typeof lightOpts)[number];

const DEFAULT_LIGHT_THEME: LightState = "day";

const STORAGE_VALUE = "light_theme";

const style = ["standard", "standard-satellite"] as const;
export type MapStyle = (typeof style)[number];

const DEFAULT_MAP_STYLE: MapStyle = "standard";

const STYLE_STORAGE = "map_style";

// Define the shape of the context
interface LightContextType {
  lightState: LightState;
  setLightState: (v: LightState) => void;

  mapStyle: MapStyle;
  setMapStyle: (s: MapStyle) => void;
}

// Create the context with default fallback
const LightContext = createContext<LightContextType>({
  lightState: DEFAULT_LIGHT_THEME,
  setLightState: () => {},

  mapStyle: DEFAULT_MAP_STYLE,
  setMapStyle: () => {},
});

// Context provider component
export const LightValueProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lightState, setLightState] = useState<LightState>(() => {
    const stored = localStorage.getItem(STORAGE_VALUE);
    return stored && lightOpts.includes(stored as LightState)
      ? (stored as LightState)
      : DEFAULT_LIGHT_THEME;
  });

  const [mapStyle, setMapStyle] = useState<MapStyle>(() => {
    const storage = localStorage.getItem(STYLE_STORAGE);
    return storage && style.includes(storage as MapStyle)
      ? (storage as MapStyle)
      : DEFAULT_MAP_STYLE;
  });

  // Persist in localStorage when value changes
  useEffect(() => {
    localStorage.setItem(STORAGE_VALUE, lightState);
  }, [lightState]);

  useEffect(() => {
    localStorage.setItem(STYLE_STORAGE, mapStyle);
  }, [mapStyle]);

  const value = {
    lightState,
    setLightState,

    mapStyle,
    setMapStyle,
  };

  return (
    <LightContext.Provider value={value}>{children}</LightContext.Provider>
  );
};

// Hook for consuming context
export const useLightTheme = () => useContext(LightContext);

// _________________________________________________________________________________________
