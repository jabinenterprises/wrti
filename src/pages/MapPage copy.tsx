import { useState } from "react";
// import { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { MapPin, Volume2, Info, Home, Compass } from "lucide-react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
// import { parkAPI } from "../services/api";
// import { useToast } from "../contexts/ToastContext";
// import Button from "../components/Button";
// import TreeModal from "../components/TreeModal";
// import LocationButton from "../components/LocationButton";

import { BottomSheet } from "@/components/BottomSheet";
// import type { BottomSheetRef } from "@/components/BottomSheet";

import MapView from "@/components/Map";

mapboxgl.accessToken =
  process.env.REACT_APP_MAPBOX_TOKEN ||
  "pk.eyJ1IjoiZGVubmlzbWFnYW1ibzc0IiwiYSI6ImNtZGU3NXpvYjBka2Qya3M1a2MyZmhnZHkifQ.GrCtnMrlbrigTZPwWKcdVQ";

// interface Tree {
//   id: string;
//   name: string;
//   species: string;
//   family: string;
//   description: string;
//   lat: number;
//   lng: number;
//   image: string;
//   audio_url: string;
// }

// interface UserLocation {
//   lat: number;
//   lng: number;
// }

const MapPage = () => {
  // const mapContainer = useRef(null);
  // const [userLocation, setUserLocation] = useState(null);
  // const [locationError, setLocationError] = useState("");
  // const [loadingMap, setLoadingMap] = useState(true);
  // const sheetRef = useRef<BottomSheetRef>(null);

  const [sheetHeight, setSheetHeight] = useState("15vh");

  const [map, setMap] = useState<mapboxgl.Map | null>(null);

  // const [open, setOpen] = useState(false);
  console.log(sheetHeight);

  // Calculate heights based on viewport
  // const viewportHeight =
  typeof window !== "undefined" ? window.innerHeight : 800;
  // const collapsedHeight = Math.round(viewportHeight * 0.1); // 10% visible when collapsed
  // const maxHeight = Math.round(viewportHeight * 0.8); // 80% of viewport

  // const mapContainer = document.querySelector(".map-container");

  // if (mapContainer) {
  //   setLoadingMap(false);
  // } else {
  //   setLoadingMap(true);
  // }

  //   const navigate = useNavigate();
  //   const { showToast } = useToast();
  //   const mapRef = useRef<HTMLDivElement>(null);

  //   const [trees, setTrees] = useState<Tree[]>([]);
  //   const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  //   const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  //   const [hoveredTree, setHoveredTree] = useState<Tree | null>(null);
  //   const [popoverPosition, setPopoverPosition] = useState<{
  //     x: number;
  //     y: number;
  //     placement: string;
  //   } | null>(null);
  //   const [loading, setLoading] = useState(true);
  //   const [locationError, setLocationError] = useState<string | null>(null);

  // Initialize map
  //   useEffect(() => {
  //     const map = new mapboxgl.Map({
  //       container: mapContainer.current,
  //       style: "mapbox://styles/dennismagambo74/cmf333p7401c001sd0buv2yd4",
  //       center: [-122.4194, 37.7749],
  //       zoom: 13,
  //     });

  //     map.addControl(new mapboxgl.NavigationControl(), "top-right");

  //     // Try to get user's location
  //     if (navigator.geolocation) {
  //       navigator.geolocation.getCurrentPosition(
  //         (position) => {
  //           const { longitude, latitude } = position.coords;
  //           //   setUserLocation({ lng: longitude, lat: latitude });
  //           setLocationError("");

  //           // Center map on user's location
  //           map.setCenter([longitude, latitude]);

  //           // Add user location marker
  //           new mapboxgl.Marker({
  //             color: "#3b82f6",
  //             scale: 0.8,
  //           })
  //             .setLngLat([longitude, latitude])
  //             .setPopup(
  //               new mapboxgl.Popup().setHTML(
  //                 '<div class="p-2">You are here</div>'
  //               )
  //             )
  //             .addTo(map);
  //         },
  //         (error) => {
  //           setLocationError(
  //             "Unable to retrieve your location. Using default location."
  //           );
  //           console.error("Geolocation error:", error);
  //         }
  //       );
  //     } else {
  //       setLocationError("Geolocation is not supported by this browser.");
  //     }
  //   }, []);

  //   const refreshLocation = () => {
  //     setLocationError(null);
  //     navigator.geolocation.getCurrentPosition(
  //       (position) => {
  //         setUserLocation({
  //           lat: position.coords.latitude,
  //           lng: position.coords.longitude,
  //         });
  //         showToast("Location updated successfully", "success");
  //       },
  //       () => {
  //         setLocationError("Failed to update location");
  //       },
  //       {
  //         enableHighAccuracy: true,
  //         timeout: 10000,
  //         maximumAge: 0,
  //       }
  //     );
  //   };

  return (
    <div className="">
      {/* map container */}

      <div className="h-[100vh] w-screen flex flex-col overflow-hidden">
        <div
          className={`transition-all duration-300 ease-out overflow-hidden w-full h-[90vh] relative`}
          // style={{
          //   height: `calc(100vh - ${sheetHeight})`,
          //   minHeight: "8vh",
          // }}
        >
          {/* <div className="w-full" id="map-container" ref={mapContainer}></div> */}
          <MapView onMapLoad={setMap} />
        </div>
        {/* <BottomSheet onHeightChange={setSheetHeight} map={map} /> */}
      </div>
      {/* <button onClick={() => sheetRef.current?.snapTo("expanded")}>
          Expand Sheet
        </button>
        <button onClick={() => sheetRef.current?.snapTo("collapsed")}>
          Collapse Sheet
        </button> */}
    </div>
  );
};

export default MapPage;
