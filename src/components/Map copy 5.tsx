import React, { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import { useLocation } from "@/contexts/LocationContext";
import { useRoute } from "@/contexts/RouteContext";
import { useTreesWithImages } from "./hook/useTreesWithImages";
import { useTreeDetails } from "./hook/useTreeDetails";
import { type Tree } from "@/types/types";

mapboxgl.accessToken = import.meta.env.VITE_REACT_APP_MAPBOX_TOKEN ?? "";

interface MapProps {
  radiusMeters: number;
  selectedTree: Tree | null;
  navigateMode: boolean;
}

const createGeoJSONCircle = (
  center: [number, number],
  radiusMeters: number,
  points = 64
) => {
  const coords: [number, number][] = [];
  const [lng, lat] = center;

  for (let i = 0; i < points; i++) {
    const angle = (i * 360) / points;
    const dx = radiusMeters * Math.cos((angle * Math.PI) / 180);
    const dy = radiusMeters * Math.sin((angle * Math.PI) / 180);
    const deltaLng = dx / (111320 * Math.cos((lat * Math.PI) / 180));
    const deltaLat = dy / 110540;
    coords.push([lng + deltaLng, lat + deltaLat]);
  }

  coords.push(coords[0]);

  return {
    type: "Feature",
    geometry: {
      type: "Polygon",
      coordinates: [coords],
    },
  };
};

const MapView: React.FC<MapProps> = ({
  radiusMeters,
  selectedTree,
  navigateMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  const { userLocation, startTracking, stopTracking } = useLocation();
  const { trees } = useTreesWithImages();
  const { tree } = useTreeDetails(selectedTree?.id.toString());

  const { route, calculateRoute, drawRouteOnMap, removeRouteFromMap } =
    useRoute();

  /* ------------------------
     Init map (ONCE)
  ------------------------- */
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [36.8219, -1.2921],
      zoom: 14,
    });

    mapRef.current = map;

    map.on("load", () => {
      map.addSource("user-location", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      map.addLayer({
        id: "user-location-layer",
        type: "circle",
        source: "user-location",
        paint: {
          "circle-radius": 6,
          "circle-color": "#2563eb",
        },
      });

      map.addSource("user-radius", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      map.addLayer({
        id: "user-radius-layer",
        type: "fill",
        source: "user-radius",
        paint: {
          "fill-color": "#2563eb",
          "fill-opacity": 0.08,
        },
      });
    });

    return () => map.remove();
  }, []);

  /* ------------------------
     Start / stop tracking
  ------------------------- */
  useEffect(() => {
    startTracking({}, 500);
    return () => stopTracking();
  }, []);

  /* ------------------------
     Update user + radius
  ------------------------- */
  useEffect(() => {
    if (!mapRef.current || !userLocation) return;
    const map = mapRef.current;

    const userSource = map.getSource("user-location") as mapboxgl.GeoJSONSource;

    userSource?.setData({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: [userLocation.lng, userLocation.lat],
          },
        },
      ],
    });

    const radiusSource = map.getSource("user-radius") as mapboxgl.GeoJSONSource;

    radiusSource?.setData({
      type: "FeatureCollection",
      features: [
        createGeoJSONCircle([userLocation.lng, userLocation.lat], radiusMeters),
      ],
    });
  }, [userLocation, radiusMeters]);

  /* ------------------------
     Tree markers (static)
  ------------------------- */
  useEffect(() => {
    if (!mapRef.current || !trees.length) return;
    const map = mapRef.current;

    trees.forEach((t) => {
      new mapboxgl.Marker().setLngLat([t.lng, t.lat]).addTo(map);
    });
  }, [trees]);

  /* ------------------------
     Navigation mode
  ------------------------- */
  useEffect(() => {
    if (!navigateMode || !userLocation || !tree || !mapRef.current) {
      if (mapRef.current) removeRouteFromMap(mapRef.current);
      return;
    }

    calculateRoute([userLocation.lng, userLocation.lat], [tree.lng, tree.lat]);
  }, [navigateMode, userLocation, tree]);

  useEffect(() => {
    if (!route || !mapRef.current || !userLocation || !tree) return;

    drawRouteOnMap(mapRef.current);

    const bounds = new mapboxgl.LngLatBounds()
      .extend([userLocation.lng, userLocation.lat])
      .extend([tree.lng, tree.lat]);

    mapRef.current.fitBounds(bounds, { padding: 80 });
  }, [route]);

  return <div ref={mapContainerRef} className="w-full h-full" />;
};

export default MapView;
