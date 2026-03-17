// MobileBottomSheet.tsx
import React from "react";
import { ArrowLeft, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/BottomSheet";
import { TreeFilters } from "./TreeFilters";
import { TreeDetails } from "./TreeDetails";
import { type Tree } from "@/types/types";

interface MobileBottomSheetProps {
  radius: number;
  setRadius: (v: number) => void;
  maxCount: number;
  setMaxCount: (v: number) => void;
  nearbyTrees: (Tree & { distance: number })[];

  selectedTree: (Tree & { distance: number }) | null;
  onSelectTree: (tree: Tree | null) => void;

  // onFindOnMap: (tree: Tree) => void;
  showFindOnMapButton: boolean;
  // onFindOnMapClick: () => void;

  onNavigateToTree: (tree: Tree) => void;
}

const MobileBottomSheet: React.FC<MobileBottomSheetProps> = ({
  radius,
  setRadius,
  maxCount,
  setMaxCount,
  nearbyTrees,
  selectedTree,
  onSelectTree,
  // onFindOnMap,
  showFindOnMapButton,
  // onFindOnMapClick,
  onNavigateToTree,
}) => {
  // if (selectedTree) {
  //   console.log("Tree selected", selectedTree.common_name);
  //   // console.log("showFindOnMapButton: ", showFindOnMapButton);
  // }

  const handleBack = () => {
    onSelectTree(null);
  };

  // const handleFindOnMapClick = () => {
  //   if (selectedTree) {
  //     onFindOnMap(selectedTree);
  //     onFindOnMapClick();
  //   }
  // };

  // const treeDist = nearbyTrees.find((td) => selectedTree?.id === nearbyTrees.find((trId) => ))

  return (
    <>
      <BottomSheet>
        <div className="space-y-6">
          {selectedTree ? (
            <>
              <TreeDetails
                treeItem={selectedTree}
                onBack={handleBack}
                dist={selectedTree.distance.toFixed()}
              />
            </>
          ) : (
            <>
              <div className="space-y-3">
                <div>
                  <h2 className="text-xl font-bold mb-2">Explore Trees</h2>
                </div>

                {/* Filters (controlled by parent via props) */}
                <TreeFilters
                  treeCount={maxCount}
                  radius={radius}
                  onTreeCountChange={setMaxCount}
                  onRadiusChange={setRadius}
                />

                <h3 className="text-base font-semibold">
                  Nearby Trees ({nearbyTrees.slice(0, maxCount).length})
                </h3>

                {/* Divider */}
                <div className="border-t border-gray-200 my-2" />
              </div>

              <div className="">
                {nearbyTrees.slice(0, maxCount).length === 0 ? (
                  <p className="text-gray-500 py-4">
                    No trees within selected radius.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[45vh] overflow-y-auto pb-[80px]">
                    {nearbyTrees.slice(0, maxCount).map((t) => (
                      <div
                        key={t.id}
                        onClick={() => onSelectTree(t)}
                        className="flex items-center bg-gray-50 p-3 rounded-xl border shadow-sm"
                      >
                        <img
                          src="/icons/tree-marker.png"
                          alt="tree"
                          className="w-12 h-12 mr-3"
                        />

                        <div className="flex-1">
                          <p className="font-medium">{t.common_name}</p>
                          <p className="text-gray-500 text-sm">{t.species}</p>
                        </div>

                        <div className="text-blue-600 font-semibold">
                          {t.distance.toFixed(1)} m
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* {selectedTree && (
            <div className="p-4 space-y-3">
              <img
                src={mainImageFor(selectedTree.id)}
                className="w-full h-40 object-cover rounded-lg"
              />

              <h2 className="text-lg font-semibold">
                {selectedTree.common_name}
              </h2>
              <p>{selectedTree.species}</p>

              <button
                onClick={() => onNavigateTree(selectedTree)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg w-full"
              >
                Find on map
              </button>
            </div>
          )} */}
              </div>
            </>
          )}
        </div>
      </BottomSheet>

      {/* Find on Map Button - replaces bottom nav */}
      {selectedTree && showFindOnMapButton && (
        <div className="fixed left-0 right-0 bottom-0 z-50 bg-background/90 backdrop-blur-lg border-t border-border safe-area-bottom animate-slide-up">
          <div className="container mx-auto px-4 py-3">
            <Button
              variant="default"
              className="w-full"
              size="lg"
              onClick={() => onNavigateToTree(selectedTree)}
            >
              <MapPin className="w-5 h-5 mr-2" />
              Find on Map
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default MobileBottomSheet;
