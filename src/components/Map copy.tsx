import { useState, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { Navigation } from "lucide-react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
// import * as turf from "@turf/turf";

// import distance from "@turf/distance";
// import { point } from "@turf/helpers";

import { useLocation as useLoc } from "@/contexts/LocationContext";

import { useLightTheme } from "@/contexts/ThemeContext";

// import type { NavigationState } from "@/types/types";

import { useRoute } from "@/contexts/RouteContext";

import { useTreeDetails } from "./hook/useTreeDetails";
import { useTreesWithImages } from "./hook/useTreesWithImages";

mapboxgl.accessToken =
  import.meta.env.VITE_REACT_APP_MAPBOX_TOKEN ||
  "pk.eyJ1IjoiZGVubmlzbWFnYW1ibzc0IiwiYSI6ImNtZGU3NXpvYjBka2Qya3M1a2MyZmhnZHkifQ.GrCtnMrlbrigTZPwWKcdVQ";

type MapViewProps = {
  onMapLoad?: (map: mapboxgl.Map) => void;
};

// const lightOpts = ["dawn", "day", "dusk", "night"] as const;
// type LightState = (typeof lightOpts)[number];

// const STORAGE_VALUE = "light_theme";

const MapView: React.FC<MapViewProps> = ({ onMapLoad }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const { userLocation } = useLoc();

  const { lightState, mapStyle } = useLightTheme();

  const [isMapReady, setIsMapReady] = useState(false);
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);
  const [secondTargetElement, setSecondTargetElement] =
    useState<HTMLElement | null>(null);
  const recenterBtnRef = useRef<HTMLButtonElement>(null);
  const mapLegendRef = useRef<HTMLDivElement>(null);

  // const [navigationState, setNavigationState] = useState<NavigationState>({
  //   mode: "explore",
  // });
  const [treeMarkers, setTreeMarkers] = useState<mapboxgl.Marker[]>([]);

  const { trees, getMainImage } = useTreesWithImages();

  const navigate = useNavigate();

  // const location = useLocation();

  const [searchParams] = useSearchParams();
  const treeId = searchParams.get("treeId");
  const navigateToTree = searchParams.get("navigate") === "true";
  const isTreeNavigationMode = Boolean(treeId && navigateToTree);
  const viewTree = searchParams.get("navigate") === "false";
  const isTreeViewMode = Boolean(treeId && viewTree);
  const { tree } = useTreeDetails(treeId?.toString());
  const coords: [number, number] = [tree?.lng!, tree?.lat!];

  const { route, calculateRoute, drawRouteOnMap, removeRouteFromMap } =
    useRoute();

  const size = 100;

  const pulsingDot = {
    width: size,
    height: size,
    data: new Uint8Array(size * size * 4),

    onAdd(this: any, map: mapboxgl.Map) {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      this.context = canvas.getContext("2d")!;
      console.log("map", map);
    },

    render(this: any) {
      const duration = 1000;
      const t = (performance.now() % duration) / duration;

      const radius = (size / 2) * 0.3;
      const outerRadius = (size / 2) * 0.7 * t + radius;
      const context = this.context;

      context.clearRect(0, 0, size, size);

      // outer circle
      context.beginPath();
      context.arc(size / 2, size / 2, outerRadius, 0, Math.PI * 2);
      context.fillStyle = `rgba(0, 136, 255, ${1 - t})`;
      context.fill();

      // inner circle
      context.beginPath();
      context.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(0, 136, 255, 1)`;
      context.strokeStyle = "white";
      context.lineWidth = 2 + 2 * (1 - t);
      context.fill();
      context.stroke();

      this.data = context.getImageData(0, 0, size, size).data;

      mapRef.current!.triggerRepaint();

      return true;
    },
  };

  const flyToUserLocation = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.flyTo({
        center: [userLocation.lng, userLocation.lat],
        zoom: 16,
        essential: true,
      });
    }
  };

  // useEffect(() => {
  //   const addMarker = () => {
  //     // if (!mapRef.current) return;

  //     const treeMarker = new mapboxgl.Marker({
  //       color: "red",
  //     })
  //       .setLngLat(coords)
  //       .setPopup(
  //         new mapboxgl.Popup().setHTML(
  //           `<div><h3>${tree?.common_name}</h3></div>`
  //         )
  //       )
  //       .addTo(mapRef.current!);

  //     setTreeMarkers([treeMarker]);
  //   };

  //   addMarker;
  // }, [treeId]);

  // Effect 2: Calculate route when in hotel navigation mode with all data ready
  useEffect(() => {
    const treeCoords: [number, number] = [
      tree?.lng as number,
      tree?.lat as number,
    ];
    if (isTreeNavigationMode && tree && userLocation && isMapReady) {
      const start: [number, number] = [userLocation.lng, userLocation.lat];
      calculateRoute(start, treeCoords);
    }
  }, [isTreeNavigationMode, tree, userLocation, isMapReady, calculateRoute]);

  const setupExploreAllTreesMode = () => {
    // if (!mapRef.current) return;

    const markers = trees.map((treeMrk) => {
      const mainImg = getMainImage(treeMrk.id);
      return new mapboxgl.Marker({
        color: "#16a34a",
      })
        .setLngLat([treeMrk.lng, treeMrk.lat])
        .setPopup(
          new mapboxgl.Popup().setHTML(
            `
            <div className="popupImg">
              ${
                mainImg?.is_main
                  ? `<img src="${mainImg.image_path}" alt="tree silhouette" loading="lazy" />`
                  : '<img src="/tree2.png" alt="tree silhouette" loading="lazy" />'
              }
            </div>
            <div className="textContent">
              <h3 className="cmnName">${treeMrk.common_name}</h3>
              <p className="species">species: ${treeMrk.species}</p>
              <a href="/trees/${treeMrk.id}">View Details</a>
            </div>
          `
          )
        )
        .addTo(mapRef.current!);
    });

    setTreeMarkers(markers);

    // Global function for tree navigation
    (window as any).findRouteToTree = (treeId: string) => {
      navigate(`/map?treeId=${treeId}&navigate=true`);
    };
  };

  const setupTreeNavigationMode = () => {
    // if (!mapRef.current || !tree || !userLocation) return;

    const treeMarker = new mapboxgl.Marker({
      color: "red",
    })
      .setLngLat(coords)
      .setPopup(
        new mapboxgl.Popup().setHTML(`<div><h3>${tree?.common_name}</h3></div>`)
      )
      .addTo(mapRef.current!);

    setTreeMarkers([treeMarker]);

    // Draw route if available
    if (route) {
      drawRouteOnMap(mapRef.current!);

      const bounds = new mapboxgl.LngLatBounds()
        .extend([userLocation?.lng!, userLocation?.lat!])
        .extend(coords);

      mapRef.current?.fitBounds(bounds, { padding: 80 });
    }

    (window as any).showTreeDetails = (treeId: string) => {
      navigate(`/trees/${treeId}`);
    };
  };

  const setupTreeViewMode = () => {
    const treeMarker = new mapboxgl.Marker({
      color: "red",
    })
      .setLngLat(coords)
      .setPopup(
        new mapboxgl.Popup().setHTML(`<div><h3>${tree?.common_name}</h3></div>`)
      )
      .addTo(mapRef.current!);

    setTreeMarkers([treeMarker]);

    (window as any).showTreeDetails = (treeId: string) => {
      navigate(`/trees/${treeId}`);
    };
  };

  // Update map visualization based on current mode
  useEffect(() => {
    if (!mapContainerRef.current || !isMapReady) return;

    removeRouteFromMap(mapRef.current!);
    clearTreeMarkers();

    if (isTreeNavigationMode && tree) {
      setupTreeNavigationMode();
    } else if (isTreeViewMode && tree) {
      setupTreeViewMode();
    } else {
      setupExploreAllTreesMode();
    }
  }, [isTreeNavigationMode, userLocation, tree, trees, isMapReady, route]);

  const clearTreeMarkers = () => {
    treeMarkers.forEach((marker) => marker.remove());
    setTreeMarkers([]);
  };

  // const switchToExploreMode = () => {
  //   // Simply navigate without hotel parameters - this triggers the mode change
  //   navigate("/map", { replace: true });
  // };

  useEffect(() => {
    if (!mapContainerRef.current || !userLocation) return;

    // removeRouteFromMap(mapRef.current!);
    // clearTreeMarkers();

    if (mapContainerRef.current) {
      const findTargetElement = () => {
        const element = document.querySelector(".mapboxgl-ctrl-bottom-right");
        const leftElement = document.querySelector(
          ".mapboxgl-ctrl-bottom-left"
        );

        if (element || leftElement) {
          setSecondTargetElement(element as HTMLElement);
          setTargetElement(leftElement as HTMLElement);

          return true;
        }

        return false;
      };

      const interval = setInterval(() => {
        if (findTargetElement()) return;

        clearInterval(interval);
      }, 100);
    }

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      // style: "mapbox://styles/dennismagambo74/cmf333p7401c001sd0buv2yd4",
      style: `mapbox://styles/mapbox/${mapStyle}`,
      center: [userLocation.lng, userLocation.lat],
      config: {
        basemap: {
          lightPreset: lightState,
        },
      },
      zoom: 16,
      // reuseMaps: true,
    });

    mapRef.current = map;

    map.on("load", async () => {
      setIsMapReady(true);
      map.addImage("pulsing-dot", pulsingDot as any, { pixelRatio: 2 });

      map.addSource("user-location", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: {},
              geometry: {
                type: "Point",
                coordinates: [userLocation.lng, userLocation.lat],
              },
            },
          ],
        },
      });

      map.addLayer({
        id: "user-location-layer",
        type: "symbol",
        source: "user-location",
        layout: {
          "icon-image": "pulsing-dot",
        },
      });

      // if (isTreeNavigationMode && tree) {
      //   setupTreeNavigationMode();
      // } else {
      //   setupExploreAllTreesMode();
      // }

      // if (isTreeNavigationMode && treeId) {
      //   loadAllTrees();
      // }
      onMapLoad?.(map);
    });

    map.addControl(new mapboxgl.NavigationControl(), "bottom-right");

    // map.setMaxRenderFrameRate(30);

    map.dragRotate.disable();
    map.touchZoomRotate.disableRotation();
    map.setPitch(0);
    map.setBearing(0);

    map.on("style.load", () => {
      const layersToRemove = [
        "poi-label",
        "transit-label",
        "building",
        "road-label",
      ];
      layersToRemove.forEach((layer) =>
        map.removeLayer(layer.replace(" ", ""))
      );
    });

    return () => map.remove();
  }, [userLocation]);

  useEffect(() => {
    if (!mapRef.current) return;

    try {
      mapRef.current.setConfig("basemap", { lightPreset: lightState });
    } catch (error) {
      console.error("Error updating lightPreset:", error);
    }
  }, [lightState]);

  useEffect(() => {
    if (!mapRef.current) return;

    try {
      mapRef.current.setStyle(`mapbox://styles/mapbox/${mapStyle}`);
    } catch (error) {
      console.error("Error updating map style:", error);
    }
  }, [mapStyle]);

  return (
    <>
      <div
        ref={mapContainerRef}
        style={{ width: "100%", height: "100%" }}
        className="map-container"
      />

      {targetElement &&
        createPortal(
          <div
            ref={mapLegendRef}
            className="absolute bottom-10 left-2 w-40 bg-white/80 backdrop-blur-sm rounded-lg p-3 text-sm"
          >
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
              <span>Your Location</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-600 rounded-full"></div>
              <span>Trees</span>
            </div>
          </div>,
          targetElement
        )}

      {isMapReady &&
        secondTargetElement &&
        createPortal(
          <button
            ref={recenterBtnRef}
            className="mapboxgl-ctrl mapbox-ctrl-locate relative flex items-center justify-center w-9 h-9 p-2 bg-white border-[3px] border-gray-500/30 rounded-full cursor-pointer font-semibold shadow-lg "
            onClick={flyToUserLocation}
          >
            <Navigation className="fill-gray-800 stroke-gray-800" />
          </button>,
          secondTargetElement
        )}

      {/* <button className="absolute bottom-5 right-0 z-10 py-3 px-3 bg-white border rounded-full cursor-pointer font-semibold">
        <Navigation />
      </button> */}
    </>
  );
};

export default MapView;
