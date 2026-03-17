import React, { useState } from "react";
import { ArrowLeft, Check, Heart, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTreeDetails } from "./hook/useTreeDetails";
import { useTreesWithImages } from "./hook/useTreesWithImages";
import { type Tree } from "@/types/types";

interface TreeDetailsProps {
  treeItem: Tree;
  onBack: () => void;
  distance: number;
}

export const TreeDetails = ({
  treeItem,
  onBack,
  distance,
}: TreeDetailsProps) => {
  const { mainImage, otherImages } = useTreeDetails(treeItem.id.toString());
  const { favorites, toggleFavorite, visitedTrees, markAsVisited } =
    useTreesWithImages();
  const isFavorite = favorites.includes(treeItem.id.toString());
  const isVisited = visitedTrees.includes(treeItem.id.toString());

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="flex items-center justify-center object-fill p-0"
        >
          <ArrowLeft className="min-w-5 min-h-5" />
        </Button>
        <h2 className="font-display text-2xl font-bold flex-1">
          {treeItem.common_name}
        </h2>
        <Button
          variant="link"
          size="icon"
          onClick={() => toggleFavorite(treeItem.id.toString())}
        >
          <Heart
            className={cn(
              "min-w-5 min-h-5 transition-colors",
              isFavorite ? "fill-destructive text-destructive" : ""
            )}
          />
        </Button>
      </div>

      {/* image section */}
      <div className="aspect-video bg-gray-200 rounded-xl overflow-hidden flex items-center justify-center max-h-80 w-full relative">
        {mainImage?.is_main ? (
          <>
            <img
              src={mainImage.image_path}
              alt={treeItem.common_name}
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

      {/* Quick Info */}
      <div className="flex flex-wrap gap-2">
        <span className="text-sm bg-primary/10 text-primary px-3 py-1.5 rounded-full font-medium">
          {treeItem.family}
        </span>
        <span className="text-sm bg-muted text-muted-foreground px-3 py-1.5 rounded-full flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {distance}m away
        </span>
        {isVisited && (
          <span className="text-sm bg-accent/20 text-accent-foreground px-3 py-1.5 rounded-full flex items-center gap-1">
            <Check className="w-3 h-3" />
            Visited
          </span>
        )}
      </div>

      {/* Species */}
      <p className="text-muted-foreground italic">{treeItem.species}</p>

      {/* Description */}
      <p className="text-foreground leading-relaxed">{treeItem.description}</p>
    </div>
  );
};
