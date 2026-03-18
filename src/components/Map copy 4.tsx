// Map.tsx (Medium-optimized version)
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

import { useLocation } from "@/contexts/LocationContext";
import { useLightTheme } from "@/contexts/ThemeContext";
import { useRoute } from "@/contexts/RouteContext";
import { useTreeDetails } from "./hook/useTreeDetails";
import { useTreesWithImages } from "./hook/useTreesWithImages";
import type { Tree } from "@/types/types";

mapboxgl.accessToken =
  import.meta.env.VITE_REACT_APP_MAPBOX_TOKEN ||
  "pk.eyJ1IjoiZGVubmlzbWFnYW1ibW...";

/* ---------------------------
   Helpers
----------------------------*/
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

function pointFeature(lng: number, lat: number) {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Point", coordinates: [lng, lat] },
      },
    ],
  } as GeoJSON.FeatureCollection;
}

/* ---------------------------
   Props
----------------------------*/
type MapViewProps = {
  radiusMeters: number; // from parent
  onMapLoad?: (map: mapboxgl.Map) => void;
  onNearbyChange?: (nearby: (Tree & { distance: number })[]) => void;
  navigationTarget?: Tree | null; // tree to focus / route to (optional)
  onNavigationComplete?: () => void;

  selectedTree: Tree | null;
  navigateMode: boolean;
};

const MapView: React.FC<MapViewProps> = ({
  radiusMeters,
  onMapLoad,
  onNearbyChange,
  navigationTarget,
  onNavigationComplete,
  selectedTree,
  navigateMode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  const { userLocation, startTracking, stopTracking } = useLocation();
  const { lightState, mapStyle } = useLightTheme();

  const { trees, getMainImage } = useTreesWithImages();
  const { route, calculateRoute, drawRouteOnMap, removeRouteFromMap } =
    useRoute();

  // route/tree detail hooks kept in place if you need them
  const [leftControlTarget, setLeftControlTarget] =
    useState<HTMLElement | null>(null);
  const [rightControlTarget, setRightControlTarget] =
    useState<HTMLElement | null>(null);

  const [isMapReady, setIsMapReady] = useState(false);
  const RECENTER_THRESHOLD_PX = 120;
  const [autoFollow, setAutoFollow] = useState(false);

  // Markers: keep a stable map of DOM markers for trees
  const treeMarkersRef = useRef<globalThis.Map<string, mapboxgl.Marker>>(
    new globalThis.Map<string, mapboxgl.Marker>()
  );

  // Selected-tree marker used during navigation (separate marker)
  const selectedMarkerRef = useRef<mapboxgl.Marker | null>(null);

  // Whether we've loaded custom images
  const userIconLoadedRef = useRef(false);
  const treeIconLoadedRef = useRef(false);

  const hideAllTreeMarkersExcept = (treeId: number) => {
    treeMarkersRef.current?.forEach((marker, id) => {
      marker.getElement().style.display =
        id === treeId.toString() ? "block" : "none";
    });
  };

  const showAllTreeMarkers = () => {
    treeMarkersRef.current?.forEach((marker) => {
      marker.getElement().style.display = "block";
    });
  };

  /* ---------------------------
     Initialize map once
  ----------------------------*/
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: `mapbox://styles/mapbox/${mapStyle}`,
      center: userLocation
        ? [userLocation.lng, userLocation.lat]
        : [36.8219, -1.2921],
      zoom: 14,
    });

    mapRef.current = map;

    map.on("load", () => {
      setIsMapReady(true);

      // performance tweaks (best-effort)
      try {
        (map as any).setMaxRenderFrameRate?.(30);
      } catch (e) {
        // ignore
      }
      map.dragRotate.disable();
      map.touchZoomRotate.disableRotation();
      map.setPitch(0);
      map.setBearing(0);

      // user point source for icon
      if (!map.getSource("user-point")) {
        map.addSource("user-point", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: [],
          },
        });
      }

      // try to add user image once (if exists)
      const userIconUrl = "/icons/user-dot.png";
      map.loadImage(userIconUrl, (err, img) => {
        if (!err && img) {
          try {
            if (!map.hasImage("user-dot")) map.addImage("user-dot", img);
            userIconLoadedRef.current = true;
            // add symbol layer if missing
            if (!map.getLayer("user-symbol")) {
              map.addLayer({
                id: "user-symbol",
                type: "symbol",
                source: "user-point",
                layout: {
                  "icon-image": "user-dot",
                  "icon-size": 0.1,
                  "icon-allow-overlap": true,
                  "icon-ignore-placement": true,
                },
              });
            }
          } catch (e) {
            userIconLoadedRef.current = false;
          }
        } else {
          // fallback: use circle layer if image not available
          if (!map.getLayer("user-circle")) {
            map.addLayer({
              id: "user-circle",
              type: "circle",
              source: "user-point",
              paint: {
                "circle-radius": 8,
                "circle-color": "#007AFF",
                "circle-stroke-color": "#fff",
                "circle-stroke-width": 2,
              },
            });
          }
        }
      });

      // radius visualization: a separate geojson point + circle layer with 'circle-radius' in meters via expression isn't directly supported,
      // we'll approximate with a fill layer using a small polygon computed client-side, but we batch updates and limit complexity.
      map.addSource("user-radius-poly", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "user-radius-fill",
        type: "fill",
        source: "user-radius-poly",
        paint: {
          "fill-color": "#1e3a8a",
          "fill-opacity": 0.08,
        },
      });

      // tree icon (DOM markers used, but we also attempt to preload image for potential future symbol usage)
      map.loadImage("/icons/tree-marker.png", (err, img) => {
        if (!err && img) {
          try {
            if (!map.hasImage("tree-icon")) map.addImage("tree-icon", img);
            treeIconLoadedRef.current = true;
          } catch (e) {
            treeIconLoadedRef.current = false;
          }
        }
      });

      onMapLoad?.(map);
    });

    // find portal targets once map controls exist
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
     Start/Stop tracking on mount/unmount
  ----------------------------*/
  useEffect(() => {
    startTracking({}, 500);
    return () => {
      stopTracking();
      // cleanup markers
      treeMarkersRef.current.forEach((m) => m.remove());
      treeMarkersRef.current.clear();
      if (selectedMarkerRef.current) {
        selectedMarkerRef.current.remove();
        selectedMarkerRef.current = null;
      }
      // remove route if any
      if (mapRef.current) removeRouteFromMap(mapRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------------------
     Update user source & radius polygon on location / radius change
     (no heavy animation; update GeoJSON source only)
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady || !userLocation) return;

    // update user point source
    const userSrc = map.getSource("user-point") as
      | mapboxgl.GeoJSONSource
      | undefined;
    userSrc?.setData(pointFeature(userLocation.lng, userLocation.lat));

    // update radius polygon (batching and keeping a relatively small point count)
    // create a simple polygon approximation with 32 points (cheap)
    const createCircle = (
      centerLng: number,
      centerLat: number,
      radiusM: number,
      points = 32
    ) => {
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
    };

    try {
      const poly = createCircle(
        userLocation.lng,
        userLocation.lat,
        radiusMeters,
        32
      );
      const src = map.getSource("user-radius-poly") as
        | mapboxgl.GeoJSONSource
        | undefined;
      src?.setData({ type: "FeatureCollection", features: [poly] });
    } catch (e) {
      // ignore polygon update errors silently
    }

    // Hybrid recenter: center only if outside threshold or autoFollow enabled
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLocation, isMapReady, radiusMeters, autoFollow]);

  /* ---------------------------
     Create tree markers once and reuse them.
     When trees change we only add missing markers and remove markers for deleted trees.
  ----------------------------*/
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    const existing = treeMarkersRef.current;
    const nextIds = new Set(trees.map((t) => t.id.toString()));

    // remove markers not present anymore
    existing.forEach((marker, id) => {
      if (!nextIds.has(id)) {
        marker.remove();
        existing.delete(id);
      }
    });

    // add markers for new trees
    trees.forEach((t) => {
      const idStr = t.id.toString();
      if (!existing.has(idStr)) {
        const el = document.createElement("img");
        el.src = "/icons/tree-marker.png";
        el.alt = t.common_name ?? "tree";
        el.width = 36;
        el.height = 36;
        el.style.borderRadius = "6px";
        el.style.objectFit = "contain";
        el.style.cursor = "pointer";

        const popupHTML = `
          <div style="display:flex;gap:8px;align-items:center;">
            <div style="width:120px;height:80px;overflow:hidden;border-radius:6px;">
              ${
                getMainImage(t.id)?.is_main
                  ? `<img src="${
                      getMainImage(t.id).image_path
                    }" style="width:120px;height:80px;object-fit:cover;" />`
                  : `<div style="width:120px;height:80px;background:#eee;"></div>`
              }
            </div>
            <div>
              <div style="font-weight:600">${t.common_name ?? ""}</div>
              <div style="font-size:12px;color:#666">${t.species ?? ""}</div>
            </div>
          </div>
        `;

        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([t.lng, t.lat])
          .setPopup(new mapboxgl.Popup({ offset: 12 }).setHTML(popupHTML))
          .addTo(map);

        existing.set(idStr, marker);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trees, isMapReady]);

  /* ---------------------------
     Compute nearby trees (for bottom sheet) and notify parent
     This uses Haversine and runs when userLocation, trees, or radius change.
  ----------------------------*/
  useEffect(() => {
    if (!userLocation || !trees?.length) {
      onNearbyChange?.([]);
      return;
    }

    // compute distances once
    const nearby = trees
      .map((t) => {
        const d = haversineDistance(
          userLocation.lat,
          userLocation.lng,
          t.lat,
          t.lng
        );
        return { ...t, distance: d };
      })
      .filter((t) => t.distance <= radiusMeters)
      .sort((a, b) => a.distance - b.distance);

    onNearbyChange?.(nearby);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trees, userLocation, radiusMeters]);

  /* ---------------------------
     Navigation target handling:
     When navigationTarget is provided, hide all regular markers and show only selected marker,
     calculate route and fit bounds.
  ----------------------------*/
  // useEffect(() => {
  //   const map = mapRef.current;
  //   if (!map || !isMapReady) return;

  //   // if no nav target: restore markers and remove selected marker + route
  //   if (!navigationTarget) {
  //     // show all markers
  //     treeMarkersRef.current.forEach((m) => {
  //       const el = m.getElement();
  //       if (el) el.style.display = "";
  //     });
  //     // remove selected marker if any
  //     if (selectedMarkerRef.current) {
  //       selectedMarkerRef.current.remove();
  //       selectedMarkerRef.current = null;
  //     }
  //     // remove route
  //     removeRouteFromMap(map);
  //     onNavigationComplete?.();
  //     return;
  //   }

  //   // hide all existing markers (cheap DOM op)
  //   treeMarkersRef.current.forEach((m) => {
  //     const el = m.getElement();
  //     if (el) el.style.display = "none";
  //   });

  //   // add a special marker for the navigation target
  //   if (selectedMarkerRef.current) {
  //     selectedMarkerRef.current.remove();
  //     selectedMarkerRef.current = null;
  //   }

  //   const el = document.createElement("img");
  //   el.src = "/icons/tree-marker.png"; // could use a special icon if available
  //   el.alt = navigationTarget.common_name ?? "tree";
  //   el.width = 44;
  //   el.height = 44;
  //   el.style.borderRadius = "6px";
  //   el.style.objectFit = "contain";

  //   const selMarker = new mapboxgl.Marker({ element: el })
  //     .setLngLat([navigationTarget.lng, navigationTarget.lat])
  //     .addTo(map);

  //   selectedMarkerRef.current = selMarker;

  //   // calculate route and draw it
  //   if (userLocation) {
  //     const start: [number, number] = [userLocation.lng, userLocation.lat];
  //     const dest: [number, number] = [
  //       navigationTarget.lng,
  //       navigationTarget.lat,
  //     ];
  //     calculateRoute(start, dest);

  //     // ensure route gets drawn (RouteContext.drawRouteOnMap normally handles this)
  //     // Fit bounds once after route drawn (safe fallback)
  //     const bounds = new mapboxgl.LngLatBounds().extend(start).extend(dest);
  //     map.fitBounds(bounds, { padding: 80 });
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [navigationTarget, userLocation, isMapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    // Exit navigation mode
    if (!navigateMode || !selectedTree || !userLocation) {
      removeRouteFromMap(map);
      showAllTreeMarkers();
      return;
    }

    // Enter navigation mode
    hideAllTreeMarkersExcept(selectedTree.id);

    calculateRoute(
      [userLocation.lng, userLocation.lat],
      [selectedTree.lng, selectedTree.lat]
    );
  }, [navigateMode, selectedTree, userLocation, isMapReady]);

  /* Fit bounds once route is ready */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !route || !userLocation || !selectedTree) return;

    drawRouteOnMap(map);

    const bounds = new mapboxgl.LngLatBounds()
      .extend([userLocation.lng, userLocation.lat])
      .extend([selectedTree.lng, selectedTree.lat]);

    map.fitBounds(bounds, { padding: 80 });
  }, [route]);

  /* ---------------------------
     Route rendering effect (keeps existing behavior)
  ----------------------------*/
  // useEffect(() => {
  //   const map = mapRef.current;
  //   if (!map || !isMapReady) return;

  //   if (route) {
  //     drawRouteOnMap(map);
  //   } else {
  //     removeRouteFromMap(map);
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [route, isMapReady]);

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

  const toggleFollow = () => setAutoFollow((v) => !v);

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
          <div className="absolute bottom-10 left-2 w-40 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-sm z-50">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-blue-600 rounded-full" />
              <span>Your Location</span>
            </div>
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-green-600 rounded-full" />
              <span>Trees</span>
            </div>

            <div className="mt-3">
              <button
                onClick={toggleFollow}
                className="mt-1 px-2 py-1 bg-white rounded border w-full"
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
