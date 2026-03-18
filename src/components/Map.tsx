import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Navigation, Sun, Moon, Sunrise, Sunset } from "lucide-react";
import { createPortal } from "react-dom";

import { useLocation } from "@/contexts/LocationContext";
import { useRoute } from "@/contexts/RouteContext";
import { useTreesWithImages } from "./hook/useTreesWithImages";
import { useLightTheme } from "@/contexts/ThemeContext";
import { type Tree } from "@/types/types";
import { toast } from "sonner";

mapboxgl.accessToken = import.meta.env.VITE_REACT_APP_MAPBOX_TOKEN ?? "";

/* ==========================================
   TYPES & CONSTANTS
========================================== */

type MapMode = "explore" | "select" | "navigate";

interface MapProps {
  radiusMeters: number;
  selectedTree: Tree | null;
  navigateMode: boolean;
  onProximityAlert?: (tree: Tree) => void;
}

const PROXIMITY_THRESHOLD_METERS = 100;
const RECENTER_THRESHOLD_PX = 120;
const MAP_FRAME_RATE = 30;
const RADIUS_POLYGON_POINTS = 32;

/* ==========================================
   HELPER FUNCTIONS
========================================== */

function pointFeature(lng: number, lat: number): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Point", coordinates: [lng, lat] },
      },
    ],
  };
}

function createCirclePolygon(
  centerLng: number,
  centerLat: number,
  radiusM: number,
  points = RADIUS_POLYGON_POINTS,
): GeoJSON.Feature {
  const coords: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const angle = (i * 360) / points;
    const dx = radiusM * Math.cos((angle * Math.PI) / 180);
    const dy = radiusM * Math.sin((angle * Math.PI) / 180);
    const deltaLng = dx / (111320 * Math.cos((centerLat * Math.PI) / 180));
    const deltaLat = dy / 110540;
    coords.push([centerLng + deltaLng, centerLat + deltaLat]);
  }
  coords.push(coords[0]);
  return {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [coords] },
    properties: {},
  } as GeoJSON.Feature;
}

function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371000; // Earth radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/* ==========================================
   MAP COMPONENT
========================================== */

const MapView: React.FC<MapProps> = ({
  radiusMeters,
  selectedTree,
  navigateMode,
  onProximityAlert,
}) => {
  /* ---------------------------
     REFS & STATE
  ----------------------------*/
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  const { userLocation, startTracking, stopTracking } = useLocation();
  const { lightState, mapStyle, setLightState } = useLightTheme();

  const { trees, getMainImage } = useTreesWithImages();

  const { route, calculateRoute, drawRouteOnMap, removeRouteFromMap } =
    useRoute();

  // Marker bookkeeping
  const allTreeMarkersRef = useRef(new Map<string, mapboxgl.Marker>());

  // Portal targets
  const [leftControlTarget, setLeftControlTarget] =
    useState<HTMLElement | null>(null);
  const [rightControlTarget, setRightControlTarget] =
    useState<HTMLElement | null>(null);

  const [isMapReady, setIsMapReady] = useState(false);
  const [autoFollow, setAutoFollow] = useState(false);

  // Mode state machine
  const [mapMode, setMapMode] = useState<MapMode>("explore");

  // Proximity notification tracking
  const notifiedTreeIdRef = useRef<number | null>(null);

  // Theme switcher visibility
  const [showThemeSwitcher, setShowThemeSwitcher] = useState(false);

  /* ---------------------------
     PULSING DOT (User Location)
  ----------------------------*/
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

        // Outer pulsing circle
        context.beginPath();
        context.arc(size / 2, size / 2, outerRadius, 0, Math.PI * 2);
        context.fillStyle = `rgba(0, 136, 255, ${1 - t})`;
        context.fill();

        // Inner solid circle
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
  }, []);

  /* ---------------------------
     MARKER VISIBILITY HELPERS
  ----------------------------*/
  const hideAllTreeMarkersExcept = useCallback((treeId: number) => {
    allTreeMarkersRef.current.forEach((marker, id) => {
      marker.getElement().style.display =
        id === treeId.toString() ? "block" : "none";
    });
  }, []);

  const showAllTreeMarkers = useCallback(() => {
    allTreeMarkersRef.current.forEach((marker) => {
      marker.getElement().style.display = "block";
    });
  }, []);

  const emphasizeMarker = useCallback((treeId: number, emphasize: boolean) => {
    const marker = allTreeMarkersRef.current.get(treeId.toString());
    if (marker) {
      const el = marker.getElement();
      if (emphasize) {
        el.style.transform = "scale(1.3)";
        el.style.zIndex = "1000";
        el.style.filter = "drop-shadow(0 4px 8px rgba(0,0,0,0.3))";
      } else {
        el.style.transform = "scale(1)";
        el.style.zIndex = "1";
        el.style.filter = "none";
      }
    }
  }, []);

  /* ---------------------------
     INITIALIZE MAP (ONCE)
  ----------------------------*/
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: `mapbox://styles/mapbox/${mapStyle}`,
      center: [36.8219, -1.2921],
      zoom: 14,
    });

    mapRef.current = map;

    map.on("load", () => {
      setIsMapReady(true);

      // Performance optimization
      try {
        (map as any).setMaxRenderFrameRate?.(MAP_FRAME_RATE);
      } catch (e) {
        // Ignore if not supported
      }

      // Disable rotation and pitch
      map.dragRotate.disable();
      map.touchZoomRotate.disableRotation();
      map.setPitch(0);
      map.setBearing(0);

      // Add pulsing dot image
      if (!map.hasImage("pulsing-dot")) {
        map.addImage("pulsing-dot", pulsingDot, { pixelRatio: 2 });
      }

      // User location source
      if (!map.getSource("user-point")) {
        map.addSource("user-point", {
          type: "geojson",
          data: pointFeature(0, 0),
        });
      }

      // User location layer (pulsing dot)
      if (!map.getLayer("user-location-layer")) {
        map.addLayer({
          id: "user-location-layer",
          type: "symbol",
          source: "user-point",
          layout: {
            "icon-image": "pulsing-dot",
            "icon-allow-overlap": true,
            "icon-ignore-placement": true,
          },
        });
      }

      // Radius visualization source
      if (!map.getSource("user-radius-poly")) {
        map.addSource("user-radius-poly", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
      }

      // Radius visualization layer
      if (!map.getLayer("user-radius-fill")) {
        map.addLayer({
          id: "user-radius-fill",
          type: "fill",
          source: "user-radius-poly",
          paint: {
            "fill-color": "#1e3a8a",
            "fill-opacity": 0.08,
          },
        });
      }

      // Preload tree icon
      map.loadImage("/icons/tree-marker.png", (err, img) => {
        if (!err && img && !map.hasImage("tree-icon")) {
          map.addImage("tree-icon", img);
        }
      });
    });

    // Find portal targets
    const interval = setInterval(() => {
      const right = document.querySelector(
        ".mapboxgl-ctrl-bottom-right",
      ) as HTMLElement | null;
      const left = document.querySelector(
        ".mapboxgl-ctrl-bottom-left",
      ) as HTMLElement | null;
      if (right || left) {
        setRightControlTarget(right);
        setLeftControlTarget(left);
        clearInterval(interval);
      }
    }, 150);

    return () => {
      clearInterval(interval);
      map.remove();
      mapRef.current = null;
    };
  }, []); // Run once

  /* ---------------------------
     START/STOP LOCATION TRACKING
  ----------------------------*/
  useEffect(() => {
    startTracking({}, 500); // 500ms throttle
    return () => {
      stopTracking();
      // Cleanup markers
      allTreeMarkersRef.current.forEach((m) => m.remove());
      allTreeMarkersRef.current.clear();
      // Remove route
      if (mapRef.current) removeRouteFromMap(mapRef.current);
    };
  }, [startTracking, stopTracking, removeRouteFromMap]);

  /* ---------------------------
     UPDATE USER LOCATION & RADIUS
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady || !userLocation) return;

    // Update user point source
    const userSrc = map.getSource("user-point") as
      | mapboxgl.GeoJSONSource
      | undefined;
    userSrc?.setData(pointFeature(userLocation.lng, userLocation.lat));

    // Update radius polygon
    try {
      const poly = createCirclePolygon(
        userLocation.lng,
        userLocation.lat,
        radiusMeters,
      );
      const src = map.getSource("user-radius-poly") as
        | mapboxgl.GeoJSONSource
        | undefined;
      src?.setData({ type: "FeatureCollection", features: [poly] });
    } catch (e) {
      // Ignore polygon update errors
    }

    // Recenter logic
    const canvas = map.getCanvas();
    const rect = canvas.getBoundingClientRect();
    const centerPixel = [rect.width / 2, rect.height / 2];
    const userPoint = map.project([userLocation.lng, userLocation.lat]);
    const dx = userPoint.x - centerPixel[0];
    const dy = userPoint.y - centerPixel[1];
    const distPx = Math.sqrt(dx * dx + dy * dy);

    if (autoFollow) {
      map.easeTo({
        center: [userLocation.lng, userLocation.lat],
        duration: 300,
      });
    } else if (distPx > RECENTER_THRESHOLD_PX) {
      map.easeTo({
        center: [userLocation.lng, userLocation.lat],
        duration: 600,
      });
    }
  }, [userLocation, isMapReady, radiusMeters, autoFollow]);

  /* ---------------------------
     RENDER TREE MARKERS (OPTIMIZED)
     Only re-render when trees data changes, NOT on location updates
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady || !trees?.length) return;

    const existing = allTreeMarkersRef.current;
    const nextIds = new Set(trees.map((t: Tree) => t.id));

    // Remove markers that no longer exist
    existing.forEach((marker, id) => {
      if (!nextIds.has(Number(id))) {
        marker.remove();
        existing.delete(id);
      }
    });

    // Add new markers
    trees.forEach((t) => {
      const idStr = t.id.toString();
      if (!existing.has(idStr)) {
        const el = document.createElement("img");
        el.src = "/icons/tree-marker.png";
        el.alt = t.common_name || "tree";
        el.width = 36;
        el.height = 36;
        el.style.border = "none";
        el.style.borderRadius = "6px";
        el.style.objectFit = "contain";
        el.style.cursor = "pointer";
        el.style.transition = "transform 0.2s ease, filter 0.2s ease";

        const mainImg = getMainImage(t.id);
        const popupHTML = `
          <div class="popupImg">
            ${
              mainImg?.is_main
                ? `<img src="${mainImg.image_path}" alt="tree" loading="lazy" style="width:120px;height:80px;object-fit:cover;border-radius:6px" />`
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

        existing.set(idStr, marker);
      }
    });
  }, [trees, isMapReady, getMainImage]); // Removed userLocation and radiusMeters from deps

  /* ---------------------------
     PROXIMITY NOTIFICATIONS
  ----------------------------*/
  useEffect(() => {
    if (!userLocation || !trees?.length) return;

    // Find closest tree within threshold
    let closestTree: Tree | null = null;
    let minDistance = Infinity;

    trees.forEach((tree) => {
      const distance = haversineDistance(
        userLocation.lat,
        userLocation.lng,
        tree.lat,
        tree.lng,
      );
      if (distance <= PROXIMITY_THRESHOLD_METERS && distance < minDistance) {
        minDistance = distance;
        closestTree = tree;
      }
    });

    // Trigger notification if new tree is closest
    if (closestTree && closestTree.id !== notifiedTreeIdRef.current) {
      notifiedTreeIdRef.current = closestTree.id;

      toast(
        <div className="flex flex-col gap-2">
          <p className="font-semibold">You're near a tree!</p>
          <p className="text-sm">{closestTree.common_name}</p>
          <button
            onClick={() => {
              if (onProximityAlert) onProximityAlert(closestTree);
            }}
            className="text-sm text-blue-600 font-medium hover:underline text-left"
          >
            View Details →
          </button>
        </div>,
        {
          duration: 5000,
          position: "top-center",
        },
      );
    } else if (!closestTree) {
      // Reset if no tree is within threshold
      notifiedTreeIdRef.current = null;
    }
  }, [userLocation, trees, onProximityAlert]);

  /* ---------------------------
     MODE STATE MACHINE
  ----------------------------*/
  useEffect(() => {
    // Determine mode based on props
    if (navigateMode && selectedTree) {
      setMapMode("navigate");
    } else if (selectedTree) {
      setMapMode("select");
    } else {
      setMapMode("explore");
    }
  }, [navigateMode, selectedTree]);

  /* ---------------------------
     MODE TRANSITIONS
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    switch (mapMode) {
      case "explore":
        // Show all markers, remove route
        showAllTreeMarkers();
        removeRouteFromMap(map);
        break;

      case "select":
        // Emphasize selected tree, show all markers
        if (selectedTree) {
          showAllTreeMarkers();
          emphasizeMarker(selectedTree.id, true);
        }
        removeRouteFromMap(map);
        break;

      case "navigate":
        // Hide all except destination, draw route
        if (selectedTree && userLocation) {
          hideAllTreeMarkersExcept(selectedTree.id);
          emphasizeMarker(selectedTree.id, false); // Normal emphasis in navigate mode

          calculateRoute(
            [userLocation.lng, userLocation.lat],
            [selectedTree.lng, selectedTree.lat],
          );
        }
        break;
    }

    // Cleanup emphasis when leaving select mode
    return () => {
      if (mapMode === "select" && selectedTree) {
        emphasizeMarker(selectedTree.id, false);
      }
    };
  }, [
    mapMode,
    selectedTree,
    userLocation,
    isMapReady,
    showAllTreeMarkers,
    hideAllTreeMarkersExcept,
    emphasizeMarker,
    removeRouteFromMap,
    calculateRoute,
  ]);

  /* ---------------------------
     DRAW ROUTE WHEN READY
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      !route ||
      !userLocation ||
      !selectedTree ||
      mapMode !== "navigate"
    )
      return;

    drawRouteOnMap(map);

    const bounds = new mapboxgl.LngLatBounds()
      .extend([userLocation.lng, userLocation.lat])
      .extend([selectedTree.lng, selectedTree.lat]);

    map.fitBounds(bounds, { padding: 80 });
  }, [route, userLocation, selectedTree, mapMode, drawRouteOnMap]);

  /* ---------------------------
     THEME SWITCHING
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    try {
      map.setConfig("basemap", { lightPreset: lightState });
    } catch (e) {
      console.error("Error updating lightPreset:", e);
    }
  }, [lightState, isMapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    try {
      map.setStyle(`mapbox://styles/mapbox/${mapStyle}`);
    } catch (e) {
      console.error("Error updating map style:", e);
    }
  }, [mapStyle, isMapReady]);

  /* ---------------------------
     UI HANDLERS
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

  const toggleFollow = useCallback(() => {
    setAutoFollow((prev) => !prev);
  }, []);

  const handleThemeChange = useCallback(
    (theme: "day" | "night" | "dawn" | "dusk") => {
      setLightState(theme);
      setShowThemeSwitcher(false);
    },
    [setLightState],
  );

  /* ---------------------------
     RENDER
  ----------------------------*/
  return (
    <>
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Left-side legend & controls portal (bottom-left) */}
      {leftControlTarget &&
        createPortal(
          <div className="absolute bottom-10 left-2 w-40 bg-white/70 backdrop-blur-sm rounded-lg p-3 text-sm z-[100000]">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-blue-600 rounded-full" />
              <span>Your Location</span>
            </div>
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-green-600 rounded-full" />
              <span>Trees</span>
            </div>

            <div className="mt-3 space-y-2">
              <button
                onClick={toggleFollow}
                title="Toggle auto-follow"
                className="mapboxgl-ctrl follow-btn relative px-2 py-1 bg-white rounded border w-full text-xs hover:bg-gray-50 transition-colors"
              >
                {autoFollow ? "Disable Follow" : "Enable Follow"}
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowThemeSwitcher(!showThemeSwitcher)}
                  title="Change map theme"
                  className="mapboxgl-ctrl theme-btn relative px-2 py-1 bg-white rounded border w-full text-xs hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                >
                  {lightState === "day" && <Sun className="w-3 h-3" />}
                  {lightState === "night" && <Moon className="w-3 h-3" />}
                  {lightState === "dawn" && <Sunrise className="w-3 h-3" />}
                  {lightState === "dusk" && <Sunset className="w-3 h-3" />}
                  <span className="capitalize">{lightState}</span>
                </button>

                {showThemeSwitcher && (
                  <div className="absolute bottom-full left-0 mb-2 w-full bg-white rounded-lg shadow-lg border overflow-hidden">
                    <button
                      onClick={() => handleThemeChange("day")}
                      className="w-full px-3 py-2 text-xs hover:bg-gray-100 flex items-center gap-2 transition-colors"
                    >
                      <Sun className="w-3 h-3" />
                      Day
                    </button>
                    <button
                      onClick={() => handleThemeChange("night")}
                      className="w-full px-3 py-2 text-xs hover:bg-gray-100 flex items-center gap-2 transition-colors"
                    >
                      <Moon className="w-3 h-3" />
                      Night
                    </button>
                    <button
                      onClick={() => handleThemeChange("dawn")}
                      className="w-full px-3 py-2 text-xs hover:bg-gray-100 flex items-center gap-2 transition-colors"
                    >
                      <Sunrise className="w-3 h-3" />
                      Dawn
                    </button>
                    <button
                      onClick={() => handleThemeChange("dusk")}
                      className="w-full px-3 py-2 text-xs hover:bg-gray-100 flex items-center gap-2 transition-colors"
                    >
                      <Sunset className="w-3 h-3" />
                      Evening
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          leftControlTarget,
        )}

      {/* Re-center button portal (bottom-right controls area) */}
      {isMapReady &&
        rightControlTarget &&
        createPortal(
          <button
            onClick={flyToUserLocation}
            className="mapboxgl-ctrl mapbox-ctrl-locate relative flex items-center justify-center w-9 h-9 p-2 bg-white border-[3px] border-gray-500/30 rounded-full cursor-pointer font-semibold shadow-lg z-50 hover:bg-gray-50 transition-colors"
            title="Recenter to your location"
          >
            <Navigation className="fill-gray-800 stroke-gray-800" />
          </button>,
          rightControlTarget,
        )}
    </>
  );
};

export default MapView;
