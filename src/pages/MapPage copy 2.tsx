import { useState, useCallback, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
// import { useNavigate } from "react-router-dom";
// import { Tree } from "@/types/park";
// import { usePark } from "@/contexts/ParkContext";
// import { MapView } from "@/components/MapView";
import MapView from "@/components/Map";
// import { MobileBottomSheet } from "@/components/MobileBottomSheet";
import MobileBottomSheet from "@/components/MobileBottomSheet";
import { DesktopSidebar } from "@/components/DesktopSidebar";
// import { BackgroundMusicControl } from "@/components/BackgroundMusicControl";
// import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/components/hook/use-mobile";
import { Trees, ArrowLeft, Heart, BookOpen } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { useTreesWithImages } from "@/components/hook/useTreesWithImages";
import { type Tree } from "@/types/types";

import MockMap from "@/components/MockMap";

const MapPage = () => {
  const isMobile = useIsMobile();

  // Shared state:
  const [radius, setRadius] = useState<number>(500); // meters (default)
  const [maxCount, setMaxCount] = useState<number>(5); // default 5 cards
  const [nearbyTrees, setNearbyTrees] = useState<any[]>([]); // updated by Map

  // const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  const [navigationTree, setNavigationTree] = useState<Tree | null>(null);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { trees } = useTreesWithImages();

  // const [highlightedTreeId, setHighlightedTreeId] = useState<string | null>(
  //   null
  // );
  const [showFindOnMapButton, setShowFindOnMapButton] = useState(true);

  const treeId = searchParams.get("treeId");
  const navigateMode = searchParams.get("navigate") === "true";

  // const handleFindOnMap = useCallback(
  //   (tree: Tree) => {
  //     setHighlightedTreeId(selectedTree?.id.toString()!);
  //     setSelectedTree(tree);

  //     // Reset highlight after animation
  //     setTimeout(() => {
  //       setHighlightedTreeId(null);
  //     }, 2000);
  //   },
  //   [setSelectedTree]
  // );

  const handleFindOnMapClick = useCallback(() => {
    setShowFindOnMapButton(false);
  }, []);

  const selectedTree = useMemo(
    () => trees.find((t) => t.id.toString() === treeId) ?? null,
    [treeId, trees]
  );

  return (
    <>
      <div className="h-screen flex flex-col bg-background overflow-hidden">
        <div className="flex-1 flex overflow-hidden pt-[60px] pb-[72px]">
          <div className="flex-1 relative">
            <MapView
              radiusMeters={radius}
              onNearbyChange={setNearbyTrees}
              navigationTarget={navigationTree}
              onNavigationComplete={() => setNavigationTree(null)}
              selectedTree={selectedTree}
              navigateMode={navigateMode}
            />

            {/* <MockMap /> */}
          </div>

          {/* {!isMobile && <DesktopSidebar onFindOnMap={() => {}} />} */}
        </div>

        {isMobile && (
          <MobileBottomSheet
            radius={radius}
            setRadius={setRadius}
            maxCount={maxCount}
            setMaxCount={setMaxCount}
            nearbyTrees={nearbyTrees}
            selectedTree={selectedTree}
            // onSelectTree={(tree) => setSelectedTree(tree)}
            onSelectTree={(tree) => navigate(`/map?treeId=${tree?.id}`)}
            onNavigateTree={(tree: Tree) =>
              navigate(`/map?treeId=${tree.id}&navigate=true`)
            }
            onNavigateToTree={(tree) => setNavigationTree(tree)}
            // onFindOnMap={handleFindOnMap}
            showFindOnMapButton={showFindOnMapButton}
            // onFindOnMapClick={handleFindOnMapClick}
            onBack={() => navigate("/map")}
          />
        )}

        <BottomNav hidden={isMobile && showFindOnMapButton && !!selectedTree} />
      </div>
    </>
  );
};

export default MapPage;
