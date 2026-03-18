import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import MapView from "@/components/Map";
import MobileBottomSheet from "@/components/MobileBottomSheet";
import MapErrorBoundary from "@/components/MapErrorBoundary";
import MapLoadingState from "@/components/MapLoadingState";
import LocationPermissionError from "@/components/LocationPermissionError";
import MapAccessGuard from "@/components/MapAccessGuard";

import { BottomNav } from "@/components/BottomNav";

import { useIsMobile } from "@/components/hook/use-mobile";

import { useLocation } from "@/contexts/LocationContext";
import { useTreesWithImages } from "@/components/hook/useTreesWithImages";
import { type Tree } from "@/types/types";

/* ------------------------
   Distance helper
------------------------- */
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
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const MapPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { userLocation, locationError, isLoading, getCurrentLocation } =
    useLocation();
  const { trees } = useTreesWithImages();

  const isMobile = useIsMobile();

  /* ------------------------
     Filters (default values)
  ------------------------- */
  const [radius, setRadius] = useState<number>(500);
  const [maxCount, setMaxCount] = useState<number>(5);

  /* ------------------------
     URL-driven selection
  ------------------------- */
  const treeIdParam = searchParams.get("treeId");
  const navigateMode = searchParams.get("navigate") === "true";

  const selectedTree: Tree | null = useMemo(() => {
    if (!treeIdParam) return null;
    return trees.find((t) => t.id === Number(treeIdParam)) ?? null;
  }, [treeIdParam, trees]);

  /* ------------------------
     Nearby trees (REAL-TIME)
  ------------------------- */
  const nearbyTrees = useMemo(() => {
    if (!userLocation || !trees.length) return [];

    return trees
      .map((tree) => ({
        ...tree,
        distance: haversineDistance(
          userLocation.lat,
          userLocation.lng,
          tree.lat,
          tree.lng
        ),
      }))
      .filter((t) => t.distance <= radius)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, maxCount);
  }, [trees, userLocation, radius, maxCount]);

  /* ------------------------
     Navigation handlers
  ------------------------- */
  const handleSelectTree = (tree: Tree) => {
    navigate(`/map?treeId=${tree.id}`);
  };

  const handleFindOnMap = (tree: Tree) => {
    navigate(`/map?treeId=${tree.id}&navigate=true`);
  };

  const handleBack = () => {
    navigate("/map");
  };

  const handleProximityAlert = (tree: Tree) => {
    // Navigate to tree details when proximity alert is clicked
    navigate(`/map?treeId=${tree.id}`);
  };

  return (
    <MapAccessGuard>
      <MapErrorBoundary>
      <div className="h-screen flex flex-col bg-background overflow-hidden">
        {/* Loading State */}
        {isLoading && !userLocation && (
          <MapLoadingState message="Getting your location..." />
        )}

        {/* Location Permission Error */}
        {locationError && !userLocation && (
          <LocationPermissionError onRetry={getCurrentLocation} />
        )}

        <div className="flex-1 flex overflow-hidden pt-[60px] pb-[72px]">
          <div className="flex-1 relative">
            <MapView
              radiusMeters={radius}
              selectedTree={selectedTree}
              navigateMode={navigateMode}
              onProximityAlert={handleProximityAlert}
            />
          </div>

          <MobileBottomSheet
            radius={radius}
            setRadius={setRadius}
            maxCount={maxCount}
            setMaxCount={setMaxCount}
            nearbyTrees={nearbyTrees}
            selectedTree={selectedTree}
            onSelectTree={handleSelectTree}
            onNavigateToTree={handleFindOnMap}
            onBack={handleBack}
          />
        </div>

        <BottomNav hidden={isMobile && !!selectedTree} />
      </div>
      </MapErrorBoundary>
    </MapAccessGuard>
  );
};

export default MapPage;
