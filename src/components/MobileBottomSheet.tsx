import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MapPin, ArrowLeft, Heart, Headphones, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "./BottomSheet";
import { TreeFilters } from "./TreeFilters";
import { TreeDetails } from "./TreeDetails";
import { useTreeDetails } from "@/components/hook/useTreeDetails";
import { cn } from "@/lib/utils";
import { type Tree } from "@/types/types";

interface MobileBottomSheetProps {
  radius: number;
  setRadius: (v: number) => void;
  maxCount: number;
  setMaxCount: (v: number) => void;

  nearbyTrees: (Tree & { distance: number })[];
  selectedTree: Tree & { distance?: number };

  onSelectTree: (tree: Tree) => void;
  onNavigateToTree: (tree: Tree) => void;
  onBack: () => void;
}

const MobileBottomSheet: React.FC<MobileBottomSheetProps> = ({
  radius,
  setRadius,
  maxCount,
  setMaxCount,
  nearbyTrees,
  selectedTree,
  onSelectTree,
  onNavigateToTree,
  onBack,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const treeId = searchParams.get("treeId");
  // const {tree} = useTreeDetails(treeId!)
  const navigateMode = searchParams.get("navigate") === "true";

  const { mainImage, otherImages } = useTreeDetails(treeId!);

  const [isVisible, setIsVisible] = useState(false);

  const handleOpenPlayAudio = () => {
    setIsVisible(!isVisible);
  };

  return (
    <BottomSheet initialSnap={0.5}>
      {/* Tree details view */}
      {selectedTree && !navigateMode ? (
        <>
          <TreeDetails treeItem={selectedTree} distance={10} onBack={onBack} />

          {selectedTree && (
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
      ) : selectedTree && navigateMode ? (
        <>
          <div>
            <div className=" mb-4 border-b border-slate-200 relative">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onBack}
                  className="flex items-center justify-center object-fill p-0"
                >
                  <ArrowLeft className="min-w-5 min-h-5" />
                </Button>
                <h2 className="font-display text-2xl font-bold flex-1 text-transparent">
                  {selectedTree.common_name}
                </h2>
                <Button variant="link" size="icon">
                  <Heart className={cn("min-w-5 min-h-5 transition-colors")} />
                </Button>
              </div>
            </div>

            <div>
              <div className="flex">
                <div className="flex flex-col w-[80%]">
                  <h3 className="text-xl font-bold">
                    {selectedTree.common_name}
                  </h3>
                  <p className="text-lg">
                    Species:{" "}
                    <span className="font-semibold">
                      {selectedTree.species}
                    </span>
                  </p>
                  <p className="text-lg">
                    Family:{" "}
                    <span className="font-semibold">{selectedTree.family}</span>
                  </p>
                </div>

                <div className="w-[20%] flex flex-col items-center justify-center">
                  <div className="text-center gap-0">
                    <h3 className="font-bold text-2xl">
                      80
                      <span className="text-sm">m</span>
                    </h3>
                    <p className="text-xs font-medium text-gray-400">away</p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                {/* image section */}
                <div className="aspect-video bg-gray-200 rounded-xl overflow-hidden flex items-center justify-center max-h-80 w-full relative">
                  {mainImage?.is_main ? (
                    <>
                      <img
                        src={mainImage.image_path}
                        alt={selectedTree.common_name}
                        className="w-auto h-full object-cover"
                        loading="lazy"
                      />

                      {otherImages && (
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                          {/* {otherImages.map((_, index) => (
              <button
                key={index}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  currentImageIndex === index 
                    ? "bg-primary-foreground w-4" 
                    : "bg-primary-foreground/50"
                )}
                onClick={() => setCurrentImageIndex(index)}
              />
            ))} */}
                        </div>
                      )}
                    </>
                  ) : (
                    <img
                      src="/tree2.png"
                      alt="tree silhouette"
                      className="w-auto h-full object-cover"
                      loading="lazy"
                    />
                  )}
                </div>
              </div>

              <div className="py-5">
                <p className="text-base italic">{selectedTree.description}</p>

                <div className="my-5">
                  <div className="flex flex-col">
                    <div className="w-full">
                      <Button
                        className="w-full bg-green-700 text-white font-bold"
                        onClick={handleOpenPlayAudio}
                      >
                        <Headphones /> Listen to Audio
                      </Button>
                    </div>
                    {isVisible && (
                      <div>
                        <div className="flex items-center space-x-2 my-4">
                          <Volume2 className="h-5 w-5 text-green-600" />
                          <h3 className="text-base font-medium text-gray-900">
                            Audio Guide
                          </h3>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Nearby trees list */
        <div className="space-y-3">
          <div>
            <h2 className="text-xl font-bold mb-2">Explore Trees</h2>
          </div>
          <TreeFilters
            radius={radius}
            treeCount={maxCount}
            onRadiusChange={setRadius}
            onTreeCountChange={setMaxCount}
          />

          <h3 className="text-base font-semibold">
            Nearby Trees ({nearbyTrees.slice(0, maxCount).length})
          </h3>

          {/* Divider */}
          <div className="border-t border-gray-200 my-2" />

          <div className="space-y-3 max-h-[45vh] overflow-y-auto pb-[80px]">
            {nearbyTrees.map((tree) => (
              <div
                key={tree.id}
                onClick={() => onSelectTree(tree)}
                className="flex items-center p-4 rounded-xl border cursor-pointer hover:bg-muted shadow-sm"
              >
                <div className="w-[70px] h-[70px] flex items-center justify-center bg-gray-200 rounded-lg mr-3">
                  {tree.imgUrl ? (
                    <>
                      '<img src={tree.imgUrl} alt="" className="" />
                    </>
                  ) : (
                    <>
                      <img
                        src="/tree2.png"
                        alt="tree image placeholder"
                        className="w-auto h-full"
                      />
                    </>
                  )}
                </div>

                <div className="flex-1">
                  <p className="font-medium">{tree.common_name}</p>
                  <p className="text-gray-500 text-sm">{tree.species}</p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="text-blue-600 font-semibold">
                    {tree.distance.toFixed(1)} m
                  </div>
                  <p className="font-normal text-xs text-foreground-muted text-gray-400">
                    (away)
                  </p>
                </div>
              </div>
            ))}
          </div>

          {!nearbyTrees.length && (
            <p className="text-center text-muted-foreground mt-8">
              No nearby trees in this radius.
            </p>
          )}
        </div>
      )}
    </BottomSheet>
  );
};

export default MobileBottomSheet;
