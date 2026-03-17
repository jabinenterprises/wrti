import { useState, useEffect, useCallback } from "react";
import type { Tree, TreeImage } from "@/types/types";

import { fetchAllTrees, fetchAllTreeImages, type Tree as ServiceTree, type TreeImage as ServiceTreeImage } from "@/services/supabaseService";

interface TreesWithImagesReturn {
  trees: Tree[];
  mainImages: Map<number, TreeImage>;
  allImages: Map<number, TreeImage[]>; // Store ALL images for each tree
  favorites: string[];
  visitedTrees: string[];
  loading: boolean;
  error: string | null;
  getMainImage: (treeId: number) => TreeImage | undefined;
  getTreeImages: (treeId: number) => TreeImage[];
  toggleFavorite: (treeId: string) => void;
  markAsVisited: (treeId: string) => void;
  refetch: () => Promise<void>;
}

export function isTree(data: unknown): data is Tree {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    "common_name" in data &&
    "created_at" in data
  );
}

export function isTreeArray(data: unknown): data is Tree[] {
  return Array.isArray(data) && data.every(isTree);
}

export function isTreeImage(data: unknown): data is TreeImage {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    "tree_id" in data &&
    "image_path" in data &&
    "is_main" in data
  );
}

export function isTreeImageArray(data: unknown): data is TreeImage[] {
  return Array.isArray(data) && data.every(isTreeImage);
}

export function useTreesWithImages(): TreesWithImagesReturn {
  const [trees, setTrees] = useState<Tree[]>([]);
  const [mainImages, setMainImages] = useState<Map<number, TreeImage>>(
    new Map()
  );
  const [allImages, setAllImages] = useState<Map<number, TreeImage[]>>(
    new Map()
  );
  const [favorites, setFavorites] = useState<string[]>([]);
  const [visitedTrees, setVisitedTrees] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [treesData, imagesData] = await Promise.all([
        fetchAllTrees("id", false),
        fetchAllTreeImages(),
      ]);

      if (!isTreeArray(treesData)) {
        throw new Error("Invalid trees data structure");
      }

      if (!isTreeImageArray(imagesData)) {
        throw new Error("Invalid images data structure");
      }

      //   process images
      const mainImagesMap = new Map<number, TreeImage>();
      const allImagesMap = new Map<number, TreeImage[]>();

      imagesData.forEach((image) => {
        // Store in all images map
        if (!allImagesMap.has(image.tree_id)) {
          allImagesMap.set(image.tree_id, []);
        }
        allImagesMap.get(image.tree_id)!.push(image);

        // Store as main image if applicable
        if (image.is_main && !mainImagesMap.has(image.tree_id)) {
          mainImagesMap.set(image.tree_id, image);
        }
      });

      // Fallback: if no main image, use first image
      treesData.forEach((tree) => {
        if (!mainImagesMap.has(tree.id) && allImagesMap.has(tree.id)) {
          const treeImages = allImagesMap.get(tree.id)!;
          if (treeImages.length > 0) {
            mainImagesMap.set(tree.id, treeImages[0]);
          }
        }
      });

      setTrees(treesData);
      setMainImages(mainImagesMap);
      setAllImages(allImagesMap);

      //   console.log("trees test: ", treesResponse);
      //   console.log("treeImages test: ", imagesResponse);
    } catch (error) {
      setError(error instanceof Error ? error.message : "An error occured");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getMainImage = (itemId: number): TreeImage | undefined => {
    return mainImages.get(itemId);
  };

  const getTreeImages = (itemId: number): TreeImage[] => {
    return allImages.get(itemId) || [];
  };

  const toggleFavorite = useCallback((treeId: string) => {
    setFavorites((prev) =>
      prev.includes(treeId)
        ? prev.filter((id) => id !== treeId)
        : [...prev, treeId]
    );
  }, []);

  const markAsVisited = useCallback((treeId: string) => {
    setVisitedTrees((prev) =>
      prev.includes(treeId) ? prev : [...prev, treeId]
    );
  }, []);

  return {
    trees,
    mainImages,
    allImages,
    getMainImage,
    getTreeImages,
    favorites,
    visitedTrees,
    loading,
    error,
    toggleFavorite,
    markAsVisited,
    refetch: fetchData,
  };
}
