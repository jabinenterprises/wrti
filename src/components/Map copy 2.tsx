import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Navigation } from "lucide-react";
import { createPortal } from "react-dom";
import { useSearchParams, useNavigate } from "react-router-dom";

import { useLocation } from "@/contexts/LocationContext";
import { useLightTheme } from "@/contexts/ThemeContext";
import { useRoute } from "@/contexts/RouteContext";

import { useTreeDetails } from "./hook/useTreeDetails";
import { useTreesWithImages } from "./hook/useTreesWithImages";

import { type Tree } from "@/types/types";

type MarkerMap = Map<string, mapboxgl.Marker>;

/**
 * Mapbox token
 * keep your import.meta usage (already set in your environment)
 */
mapboxgl.accessToken =
  import.meta.env.VITE_REACT_APP_MAPBOX_TOKEN ||
  "pk.eyJ1IjoiZGVubmlzbWFnYW1ibW..."; // keep placeholder if env missing

/* ---------------------------
   Types
----------------------------*/
// type Tree = {
//   id: string;
//   lat: number;
//   lng: number;
//   common_name?: string;
//   species?: string;
// };

type MapViewProps = {
  onMapLoad?: (map: mapboxgl.Map) => void;
  /**
   * Optional callback: receives the currently nearby trees (filtered by radius & max count).
   * Use this to populate a bottom sheet or side list.
   */
  onNearbyChange?: (nearby: (Tree & { distance: number })[]) => void;
};

/* ---------------------------
   Helpers
----------------------------*/

// Haversine distance in meters
const haversineDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
) => {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Create simple polygon approximation of a circle around a center for visual radius
function createGeoJSONCircle(
  center: [number, number],
  radiusMeters: number,
  points = 64
) {
  const coords: [number, number][] = [];
  const [lng, lat] = center;

  for (let i = 0; i < points; i++) {
    const angle = (i * 360) / points;
    const dx = radiusMeters * Math.cos((angle * Math.PI) / 180);
    const dy = radiusMeters * Math.sin((angle * Math.PI) / 180);

    // approx conversion meters -> degrees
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
    properties: {},
  };
}

/* ---------------------------
   Component
----------------------------*/
const MapView: React.FC<MapViewProps> = ({ onMapLoad, onNearbyChange }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  // Location context controls + user location
  const { userLocation, startTracking, stopTracking } = useLocation();

  // theme/style context
  const { lightState, mapStyle } = useLightTheme();

  // Trees, details, route
  const { trees, getMainImage } = useTreesWithImages();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const treeId = searchParams.get("treeId");
  const navigateToTree = searchParams.get("navigate") === "true";
  const isTreeNavigationMode = Boolean(treeId && navigateToTree);
  const viewTree = searchParams.get("navigate") === "false";
  const isTreeViewMode = Boolean(treeId && viewTree);
  const { tree } = useTreeDetails(treeId?.toString());

  const { route, calculateRoute, drawRouteOnMap, removeRouteFromMap } =
    useRoute();

  // UI + behavior state
  const [isMapReady, setIsMapReady] = useState(false);
  const [leftControlTarget, setLeftControlTarget] =
    useState<HTMLElement | null>(null);
  const [rightControlTarget, setRightControlTarget] =
    useState<HTMLElement | null>(null);

  // Hybrid follow mode settings
  const RECENTER_THRESHOLD_PX = 120;
  const [autoFollow, setAutoFollow] = useState(false);
  const lastCenterRef = useRef<[number, number] | null>(null);

  // Nearby tree selection controls (user adjustable via UI)
  const [radiusMeters, setRadiusMeters] = useState<number>(500);
  const [maxTreesToShow, setMaxTreesToShow] = useState<number>(5);

  // Refs for marker bookkeeping
  const allTreeMarkersRef = useRef<Map<string, mapboxgl.Marker> | null>(null);

  // Animation ref - used for user point animation interpolation
  const userAnimRef = useRef<{
    animFrame?: number | null;
    from?: [number, number];
    to?: [number, number];
    startTime?: number;
    duration?: number;
  }>({ animFrame: null });

  // pulsing-dot (user) image
  const size = 100;
  const pulsingDot = useMemo(() => {
    return {
      width: size,
      height: size,
      data: new Uint8Array(size * size * 4),
      onAdd(this: any) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        this.context = canvas.getContext("2d")!;
      },
      render(this: any) {
        const duration = 1000;
        const t = (performance.now() % duration) / duration;
        const radius = (size / 2) * 0.3;
        const outerRadius = (size / 2) * 0.7 * t + radius;
        const context = this.context;
        context.clearRect(0, 0, size, size);

        context.beginPath();
        context.arc(size / 2, size / 2, outerRadius, 0, Math.PI * 2);
        context.fillStyle = `rgba(0, 136, 255, ${1 - t})`;
        context.fill();

        context.beginPath();
        context.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(0, 136, 255, 1)`;
        context.strokeStyle = "white";
        context.lineWidth = 2 + 2 * (1 - t);
        context.fill();
        context.stroke();

        this.data = context.getImageData(0, 0, size, size).data;
        mapRef.current?.triggerRepaint();
        return true;
      },
    } as any;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------------------
     Map Initialization (run once)
  ----------------------------*/
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: `mapbox://styles/mapbox/${mapStyle}`,
      center: [36.8219, -1.2921], // default center if no userLocation yet
      zoom: 14,
      // reuseMaps: true,
    });

    mapRef.current = map;

    map.on("load", () => {
      setIsMapReady(true);

      // add pulsing image used for user symbol
      map.addImage("pulsing-dot", pulsingDot as any, { pixelRatio: 2 });

      // user source & layer (initially empty)
      map.addSource("user-location", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [],
        },
      });

      map.addLayer({
        id: "user-location-layer",
        type: "symbol",
        source: "user-location",
        layout: {
          "icon-image": "pulsing-dot",
          "icon-size": 0.4,
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
        },
      });

      // radius source & fill layer (visual only)
      map.addSource("user-radius", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      map.addLayer({
        id: "user-radius-layer",
        type: "fill",
        source: "user-radius",
        paint: {
          "fill-color": "#1e3a8a",
          "fill-opacity": 0.08,
        },
      });

      // add nav control
      map.addControl(new mapboxgl.NavigationControl(), "bottom-right");

      // performance tweaks
      try {
        (map as any).setMaxRenderFrameRate?.(30);
      } catch (e) {
        // ignore if not available
      }
      map.dragRotate.disable();
      map.touchZoomRotate.disableRotation();
      map.setPitch(0);
      map.setBearing(0);

      // attempt to remove heavy style layers if present
      try {
        const layersToRemove = [
          "poi-label",
          "transit-label",
          "building",
          "road-label",
        ];
        layersToRemove.forEach((layer) => {
          if (map.getLayer(layer)) map.removeLayer(layer);
        });
      } catch (e) {
        // ignore
      }

      onMapLoad?.(map);
    });

    // find targets for portals (controls) once rendered
    const interval = setInterval(() => {
      const right = document.querySelector(
        ".mapboxgl-ctrl-bottom-right"
      ) as HTMLElement | null;
      const left = document.querySelector(
        ".mapboxgl-ctrl-bottom-left"
      ) as HTMLElement | null;
      if (right || left) {
        setRightControlTarget(right || null);
        setLeftControlTarget(left || null);
        clearInterval(interval);
      }
    }, 150);

    return () => {
      clearInterval(interval);
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  /* ---------------------------
     Start tracking when Map mounts; stop when unmounts
  ----------------------------*/
  useEffect(() => {
    startTracking({}, 500); // throttle to 500ms by default
    return () => {
      stopTracking();
      // cleanup all tree markers
      allTreeMarkersRef.current?.forEach((m) => m.remove());
      allTreeMarkersRef.current?.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------------------
     Update user point + radius polygon when userLocation changes
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady || !userLocation) return;

    // Cancel existing anim if running
    if (userAnimRef.current.animFrame) {
      cancelAnimationFrame(userAnimRef.current.animFrame);
      userAnimRef.current.animFrame = null;
    }

    // Prepare interpolation from previous position to new
    const from = userAnimRef.current.to ?? [userLocation.lng, userLocation.lat];
    const to: [number, number] = [userLocation.lng, userLocation.lat];
    const duration = 500; // ms
    const startTime = performance.now();
    userAnimRef.current = { from, to, startTime, duration, animFrame: null };

    const animate = (time: number) => {
      const s = userAnimRef.current;
      if (!s || !s.from || !s.to || !s.startTime) return;
      const t = Math.min((time - s.startTime) / s.duration!, 1);
      const lng = s.from[0] + (s.to[0] - s.from[0]) * t;
      const lat = s.from[1] + (s.to[1] - s.from[1]) * t;

      const feat = {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: { type: "Point", coordinates: [lng, lat] },
          },
        ],
      };

      const src = map.getSource("user-location") as
        | mapboxgl.GeoJSONSource
        | undefined;
      src?.setData(feat);

      if (t < 1) {
        s.animFrame = requestAnimationFrame(animate);
      } else {
        s.from = s.to;
        s.animFrame = null;
      }
    };

    userAnimRef.current.animFrame = requestAnimationFrame(animate);

    // Update the visual radius polygon
    const center: [number, number] = [userLocation.lng, userLocation.lat];
    const circleFeature = createGeoJSONCircle(center, radiusMeters, 64);
    const radSource = map.getSource("user-radius") as
      | mapboxgl.GeoJSONSource
      | undefined;
    radSource?.setData({
      type: "FeatureCollection",
      features: [circleFeature],
    });

    // Hybrid recenter logic: compute pixel distance from map center
    const canvas = map.getCanvas();
    const rect = canvas.getBoundingClientRect();
    const centerPixel = [rect.width / 2, rect.height / 2];
    const userPoint = map.project([userLocation.lng, userLocation.lat]);
    const dx = userPoint.x - centerPixel[0];
    const dy = userPoint.y - centerPixel[1];
    const distPx = Math.sqrt(dx * dx + dy * dy);

    if (autoFollow) {
      // explicit follow mode: continuously center
      map.easeTo({
        center: [userLocation.lng, userLocation.lat],
        duration: 300,
      });
    } else if (distPx > RECENTER_THRESHOLD_PX) {
      // only recenters when user gets near edge of view
      map.easeTo({
        center: [userLocation.lng, userLocation.lat],
        duration: 600,
      });
    }

    lastCenterRef.current = [map.getCenter().lng, map.getCenter().lat];
  }, [userLocation, isMapReady, radiusMeters, autoFollow]);

  /* ---------------------------
     Render ALL trees as custom icon markers (DOM image markers)
     Nearby trees (filtered by radius) are computed separately and NOT shown on map.
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady || !trees?.length) return;

    const existing = allTreeMarkersRef.current;
    const nextIds = new Set(trees.map((t: Tree) => t.id));
    console.log("nextIds: ", nextIds);
    console.log("existing: ", existing);

    // remove markers that are no longer present
    existing?.forEach((marker, id) => {
      if (!nextIds.has(id)) {
        marker.remove();
        existing.delete(id);
      }
    });

    // add any missing markers
    trees.forEach((t) => {
      if (!existing?.has(t.id.toString())) {
        // console.log("t: ", t);
        // create DOM element <img> for marker (custom tree icon)
        const el = document.createElement("img");
        el.src = "/icons/tree-marker.png"; // local icon - ensure file exists at this path
        el.alt = t.common_name || "tree";
        el.width = 36; // px
        el.height = 36;
        el.style.border = "none";
        el.style.borderRadius = "6px";
        el.style.objectFit = "contain";
        // el.style.boxShadow = "0 1px 4px rgba(0,0,0,0.25)";
        el.style.boxShadow = "none";
        el.style.cursor = "pointer";

        const popupHTML = `
            <div class="popupImg">
              ${
                getMainImage(t.id)?.is_main
                  ? `<img src="${
                      getMainImage(t.id).image_path
                    }" alt="tree" loading="lazy" style="width:120px;height:80px;object-fit:cover;border-radius:6px" />`
                  : '<img src="/tree2.png" alt="tree silhouette" loading="lazy" style="width:120px;height:80px;object-fit:cover;border-radius:6px" />'
              }
            </div>
            <div class="textContent">
              <h3 class="cmnName">${t.common_name ?? ""}</h3>
              <p class="species">${t.species ?? ""}</p>
            </div>
          `;

        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([t.lng, t.lat])
          .setPopup(new mapboxgl.Popup({ offset: 12 }).setHTML(popupHTML))
          .addTo(map);

        // clicking marker shows popup & maybe navigates - keep default popup behavior
        existing?.set(t.id.toString(), marker);
      }
    });
  }, [trees, isMapReady, getMainImage]);

  // /* ---------------------------
  //    Compute nearby trees (for bottom sheet) but DO NOT create markers for them
  //    We optionally notify a parent via onNearbyChange callback.
  // ----------------------------*/
  // const visibleNearbyTrees = useMemo(() => {
  //   if (!userLocation || !trees?.length) return [];
  //   const filtered = trees
  //     .map((t: Tree) => {
  //       const d = haversineDistance(
  //         userLocation.lat,
  //         userLocation.lng,
  //         t.lat,
  //         t.lng
  //       );
  //       return { ...t, distance: d };
  //     })
  //     .filter((t) => t.distance <= radiusMeters)
  //     .sort((a, b) => a.distance - b.distance)
  //     .slice(0, maxTreesToShow);
  //   return filtered;
  // }, [trees, userLocation, radiusMeters, maxTreesToShow]);

  // // notify listener (bottom sheet / UI) about nearby trees when they change
  // useEffect(() => {
  //   if (onNearbyChange) onNearbyChange(visibleNearbyTrees);
  //   console.log("visibleNearbyTrees: ", visibleNearbyTrees);
  // }, [visibleNearbyTrees, onNearbyChange]);

  /* ---------------------------
     Tree navigation mode: when user requests navigation to a tree, calculate route
  ----------------------------*/
  useEffect(() => {
    if (isTreeNavigationMode && userLocation && tree && isMapReady) {
      const start: [number, number] = [userLocation.lng, userLocation.lat];
      const dest: [number, number] = [tree.lng, tree.lat];
      calculateRoute(start, dest);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTreeNavigationMode, tree, userLocation, isMapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (route) {
      drawRouteOnMap(map);
      if (userLocation && tree) {
        const bounds = new mapboxgl.LngLatBounds()
          .extend([userLocation.lng, userLocation.lat])
          .extend([tree.lng, tree.lat]);
        map.fitBounds(bounds, { padding: 80 });
      }
    } else {
      removeRouteFromMap(map);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, isMapReady]);

  /* ---------------------------
     UI handlers
  ----------------------------*/
  const flyToUserLocation = useCallback(() => {
    const map = mapRef.current;
    if (!map || !userLocation) return;
    map.flyTo({
      center: [userLocation.lng, userLocation.lat],
      zoom: 16,
      essential: true,
    });
    setAutoFollow(false);
  }, [userLocation]);

  const toggleFollow = () => {
    setAutoFollow((v) => !v);
  };

  /* ---------------------------
     Render
  ----------------------------*/
  return (
    <>
      <div
        ref={mapContainerRef}
        style={{ width: "100%", height: "100%" }}
        className="map-container relative"
      />

      {/* Left-side legend & controls portal (bottom-left) */}
      {leftControlTarget &&
        createPortal(
          <div className="absolute bottom-10 left-2 w-44 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-sm z-50">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-blue-600 rounded-full" />
              <span>Your Location</span>
            </div>
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-green-600 rounded-full" />
              <span>Trees</span>
            </div>

            <div className="mt-3">
              <label className="block text-xs mb-1">Radius</label>
              <select
                value={radiusMeters}
                onChange={(e) => setRadiusMeters(Number(e.target.value))}
                className="w-full"
              >
                <option value={200}>200 m</option>
                <option value={500}>500 m</option>
                <option value={1000}>1 km</option>
              </select>
            </div>

            <div className="mt-2">
              <label className="block text-xs mb-1">Max trees</label>
              <select
                value={maxTreesToShow}
                onChange={(e) => setMaxTreesToShow(Number(e.target.value))}
                className="w-full"
              >
                <option value={3}>3</option>
                <option value={5}>5</option>
                <option value={10}>10</option>
              </select>
            </div>

            <div className="mt-3">
              <button
                onClick={toggleFollow}
                className="mt-1 px-2 py-1 bg-white rounded border"
              >
                {autoFollow ? "Disable Follow" : "Enable Follow"}
              </button>
            </div>
          </div>,
          leftControlTarget
        )}

      {/* Re-center button portal (bottom-right controls area) */}
      {isMapReady &&
        rightControlTarget &&
        createPortal(
          <button
            onClick={flyToUserLocation}
            className="mapboxgl-ctrl mapbox-ctrl-locate relative flex items-center justify-center w-9 h-9 p-2 bg-white border-[3px] border-gray-500/30 rounded-full cursor-pointer font-semibold shadow-lg z-50"
            title="Recenter"
          >
            <Navigation className="fill-gray-800 stroke-gray-800" />
          </button>,
          rightControlTarget
        )}
    </>
  );
};

export default MapView;
