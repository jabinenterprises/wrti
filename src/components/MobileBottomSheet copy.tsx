import { useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "./ui/select";
import { Separator } from "./ui/separator";
import { BottomSheet } from "@/components/BottomSheet";
import { type Tree } from "@/types/types";
import { TreeFilters } from "./TreeFilters";

interface MobileBottomSheetProps {
  // onFindOnMap: (tree: Tree) => void;
  // showFindOnMapButton: boolean;
  // onFindOnMapClick: () => void;
}

const MobileBottomSheet = ({}: // onFindOnMap,
// showFindOnMapButton,
// onFindOnMapClick,
MobileBottomSheetProps) => {
  // const { getNearbyTrees, selectedTree, setSelectedTree } = usePark();
  const [treeCount, setTreeCount] = useState(6);
  const [radius, setRadius] = useState(1);

  // const nearbyTrees = getNearbyTrees(treeCount, radius);

  // const handleTreeSelect = (tree: Tree) => {
  //   setSelectedTree(tree);
  // };

  // const handleBack = () => {
  //   setSelectedTree(null);
  // };

  // const handleFindOnMapClick = () => {
  //   if (selectedTree) {
  //     onFindOnMap(selectedTree);
  //     onFindOnMapClick();
  //   }
  // };
  return (
    <>
      <BottomSheet>
        <div className="space-y-6">
          <div className="space-y-3">
            <div>
              <h2 className="text-xl font-bold mb-2">Explore Trees</h2>
              {/* <p className="text-sm text-muted-foreground mb-4">
              Trees within 80m of your location
            </p> */}
            </div>

            {/* Controls */}
            {/* Filters */}
            <TreeFilters
              treeCount={treeCount}
              radius={radius}
              onTreeCountChange={setTreeCount}
              onRadiusChange={setRadius}
            />

            <h3 className="text-base font-semibold">Nearby Trees ({})</h3>

            <Separator />
          </div>
        </div>
      </BottomSheet>
    </>
  );
};

export default MobileBottomSheet;
