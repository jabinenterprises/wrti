import { useState, useEffect, useCallback } from "react";
import type { Tree, TreeImage, TreeAudio } from "@/types/types";

import { fetchTreeDetails as fetchTreeDetailsService } from "@/services/supabaseService";

export function isTree(data: unknown): data is Tree {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    "common_name" in data &&
    "family" in data &&
    "species" in data &&
    "description" in data &&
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

export function isTreeAudio(data: unknown): data is TreeAudio {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    "tree_id" in data &&
    "audio_url" in data
  );
}

export function isTreeAudioArray(data: unknown): data is TreeAudio[] {
  return Array.isArray(data) && data.every(isTreeAudio);
}

export function useTreeDetails(treeId: string | undefined) {
  const [tree, setTree] = useState<Tree | null>(null);
  const [images, setImages] = useState<TreeImage[]>([]);
  const [audio, setAudio] = useState<TreeAudio | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [visitedTrees, setVisitedTrees] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTreeDetails = async () => {
    if (!treeId) {
      setError("No tree ID was provided");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const treeDetails = await fetchTreeDetailsService(parseInt(treeId));

      const treeData = treeDetails;
      const imagesData = treeDetails.images;
      const audioData = treeDetails.audio || null;

      if (!isTree(treeData)) {
        throw new Error("Invalid tree data");
      }

      if (!Array.isArray(imagesData)) throw new Error("Invalid images data");

      if (!isTreeAudio(audioData)) {
        throw new Error("Invalid audio data");
      }

      setTree(treeData);
      setImages(imagesData);
      setAudio(audioData);

      console.log("treeData: ", treeData);
      console.log("imagesData: ", imagesData);
      console.log("audioData: ", audioData);
    } catch (error) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTreeDetails();
  }, [treeId]);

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

  const mainImage = images.find((img) => img.is_main);
  const otherImages = images.find((img) => !img.is_main);

  return {
    tree,
    images,
    mainImage,
    otherImages,
    audio,
    favorites,
    visitedTrees,
    loading,
    error,
    fetch: () => fetchTreeDetails(),
    toggleFavorite,
    markAsVisited,
  };
}
