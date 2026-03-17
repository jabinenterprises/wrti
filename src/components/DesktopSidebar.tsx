import { useState } from "react";
// import { Tree } from "@/types/park";
// import { usePark } from "@/contexts/ParkContext";
// import { TreeFilters } from "@/components/TreeFilters";
// import { TreeCard } from "@/components/TreeCard";
// import { TreeDetails } from "@/components/TreeDetails";
// import { NearbyTreesSlider } from "@/components/NearbyTreesSlider";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tree } from "@/types/types";

interface DesktopSidebarProps {
  onFindOnMap: (tree: Tree) => void;
}

export const DesktopSidebar = ({ onFindOnMap }: DesktopSidebarProps) => {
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

  return (
    <div className="w-96 h-full bg-background border-l border-border shadow-lg flex flex-col">
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">scroll area content</div>
      </ScrollArea>
    </div>
  );
};
