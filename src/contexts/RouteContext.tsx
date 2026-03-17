import React, { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";

import { useRouteProfile } from "./RouteProfileContext";

// interface RouteCoordinates {
//   start: [number, number];
//   end: [number, number];
// }

// interface MapboxRoute {
//   geometry: GeoJSON.LineString;
//   duration: number;
//   distance: number;
// }

// interface MapboxWaypoint {
//   location: [number, number];
//   name: string;
// }

// interface MapboxDirectionsResponse {
//   routes: MapboxRoute[];
//   waypoints: MapboxWaypoint[];
//   code: string;
//   uuid: string;
// }

interface RouteData {
  geometry: any;
  distance: number;
  duration: number;
  steps: Array<any>;
  //   mode?: "walking" | "cycling" | "driving";
  //   onStateChange: (state: "walking" | "cycling" | "driving") => void;
}

interface RouteContextType {
  route: RouteData | null;
  isLoading: boolean;
  error: string | null;
  calculateRoute: (
    start: [number, number],
    end: [number, number]
  ) => Promise<void>;
  clearRoute: () => void;
  drawRouteOnMap: (map: mapboxgl.Map) => void;
  removeRouteFromMap: (map: mapboxgl.Map) => void;
  pathRoute: GeoJSON.LineString | null;
  steps: Array<any>;
  dist: number;
  drtn: number;
}

// interface means {
//   mode?: "walking" | "cycling" | "driving";
// }

const TOKEN = import.meta.env.VITE_REACT_APP_MAPBOX_TOKEN;

const RouteContext = createContext<RouteContextType | undefined>(undefined);

export const RouteProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [route, setRoute] = useState<RouteData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { routeProfileState } = useRouteProfile();

  const [pathRoute, setPathRoute] = useState<GeoJSON.LineString | null>(null);
  const [steps, setSteps] = useState<[]>([]);

  const [dist, setDist] = useState<number>(0);

  const [drtn, setDrtn] = useState<number>(0);

  // console.log("This is the route context");
  // console.log(
  //   "and this is route profile from route context: ",
  //   routeProfileState
  // );

  // const availableRouteProfiles = ["walking", "cycling", "driving"] as const;

  const calculateRoute = useCallback(
    async (start: [number, number], end: [number, number]) => {
      setIsLoading(true);
      setError(null);

      try {
        const coordinates = `${start[0]},${start[1]};${end[0]},${end[1]}`;
        const url = `https://api.mapbox.com/directions/v5/mapbox/${routeProfileState}/${coordinates}?alternatives=true&continue_straight=true&geometries=geojson&language=en&overview=full&steps=true&access_token=${TOKEN}`;

        console.log("Coordinates: ", coordinates);
        console.log("URL: ", url);

        // const response = await fetch(url);
        const response = await axios.get(url);

        // setPathRoute(response.data);

        console.log("Routing response: ", response);
        console.log("Route path: ", pathRoute);

        if (response.data.routes && response.data.routes.length > 0) {
          const routeData = response.data.routes[0];

          console.log("routeData: ", routeData);

          // setRoute()
          setRoute({
            geometry: routeData.geometry,
            distance: routeData.distance,
            duration: routeData.duration,
            steps: routeData.legs[0].steps,
          });
        } else {
          setError("No route found");
        }

        if (response.data && response.data.routes.length > 0) {
          // const routeGeometry = data.routes[0].geometry;
          const routeData = response.data.routes[0].legs[0].steps;
          const treeDist = response.data.routes[0].distance;
          const dur = response.data.routes[0].duration;
          const routeLeg = response.data.routes[0].legs[0].steps;
          setPathRoute(routeData);
          setSteps(routeLeg);
          setDrtn(dur);
          setDist(treeDist);
        }

        return response.data;
      } catch (error) {
        setError("Failed to calculate route");
        console.error("Error fetching direction: ", error);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const drawRouteOnMap = useCallback(
    (map: mapboxgl.Map) => {
      console.log("Executing...");
      console.log("Route: ", route);
      if (!route) return;

      // Add route source
      if (!map.getSource("route")) {
        map.addSource("route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: route.geometry,
          },
        });
      } else {
        (map.getSource("route") as mapboxgl.GeoJSONSource).setData({
          type: "Feature",
          properties: {},
          geometry: route.geometry,
        });
      }

      // Add route layer if it doesn't exist
      if (!map.getLayer("route")) {
        map.addLayer({
          id: "route",
          type: "line",
          source: "route",
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": "#3887be",
            "line-width": 5,
            "line-opacity": 0.75,
          },
        });
      }
    },
    [route]
  );

  const removeRouteFromMap = useCallback((map: mapboxgl.Map) => {
    if (map.getLayer("route")) {
      map.removeLayer("route");
    }
    if (map.getSource("route")) {
      map.removeSource("route");
    }
  }, []);

  const clearRoute = useCallback(() => {
    setRoute(null);
    setError(null);
  }, []);

  const value = {
    route,
    isLoading,
    error,
    pathRoute,
    steps,
    dist,
    drtn,
    calculateRoute,
    clearRoute,
    drawRouteOnMap,
    removeRouteFromMap,
  };

  return (
    <RouteContext.Provider value={value}>{children}</RouteContext.Provider>
  );
};

export const useRoute = () => {
  const context = useContext(RouteContext);
  if (context === undefined) {
    throw new Error("useRoute must be used within a RouteProvider");
  }
  return context;
};
