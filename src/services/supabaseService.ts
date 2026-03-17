/**
 * Supabase Service Layer
 * 
 * Centralized service for all Supabase operations.
 * Handles: Trees, Images, Audio, Educational Content
 * 
 * DO NOT use this service for:
 * - Payments (use mysqlService)
 * - Tickets (use mysqlService)
 * - Prices (use mysqlService)
 */

import { supabase } from "@/utils/api";

// ============================================================================
// Types
// ============================================================================

export interface Tree {
  id: number;
  common_name: string;
  scientific_name: string;
  species?: string; // Alias for scientific_name
  family: string;
  description: string;
  height?: string;
  location?: string;
  latitude: number; // Required for map
  longitude: number; // Required for map
  lat: number; // Alias for latitude (required)
  lng: number; // Alias for longitude (required)
  imgUrl?: string; // Primary image URL
  conservation_status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TreeImage {
  id: number;
  tree_id: number;
  image_url: string;
  image_path?: string; // Alias for image_url
  caption?: string;
  is_primary?: boolean;
  is_main?: boolean; // Alias for is_primary
  created_at?: string;
}

export interface TreeAudio {
  id: number;
  tree_id: number;
  audio_url: string;
  audio_path?: string; // Alias for audio_url
  title?: string;
  description?: string;
  duration?: number;
  created_at?: string;
}

export interface TreeWithImages extends Tree {
  images: TreeImage[];
}

export interface TreeDetails extends Tree {
  images: TreeImage[];
  audio?: TreeAudio;
}

// ============================================================================
// Tree Operations
// ============================================================================

/**
 * Fetch all trees from Supabase
 * @param orderBy - Field to order by (default: "id")
 * @param ascending - Sort order (default: false)
 */
export async function fetchAllTrees(
  orderBy: string = "id",
  ascending: boolean = false
): Promise<Tree[]> {
  const { data, error } = await supabase
    .from("trees")
    .select("*")
    .order(orderBy, { ascending });

  if (error) {
    console.error("Failed to fetch trees:", error);
    throw new Error(`Failed to fetch trees: ${error.message}`);
  }

  return data || [];
}

/**
 * Fetch a single tree by ID
 * @param treeId - Tree ID
 */
export async function fetchTreeById(treeId: number): Promise<Tree> {
  const { data, error } = await supabase
    .from("trees")
    .select("*")
    .eq("id", treeId)
    .single();

  if (error) {
    console.error(`Failed to fetch tree ${treeId}:`, error);
    throw new Error(`Failed to fetch tree: ${error.message}`);
  }

  if (!data) {
    throw new Error(`Tree ${treeId} not found`);
  }

  return data;
}

// ============================================================================
// Tree Image Operations
// ============================================================================

/**
 * Fetch all images for a specific tree
 * @param treeId - Tree ID
 */
export async function fetchTreeImages(treeId: number): Promise<TreeImage[]> {
  const { data, error } = await supabase
    .from("tree_images")
    .select("*")
    .eq("tree_id", treeId);

  if (error) {
    console.error(`Failed to fetch images for tree ${treeId}:`, error);
    throw new Error(`Failed to fetch tree images: ${error.message}`);
  }

  return data || [];
}

/**
 * Fetch all tree images (for all trees)
 */
export async function fetchAllTreeImages(): Promise<TreeImage[]> {
  const { data, error } = await supabase
    .from("tree_images")
    .select("*");

  if (error) {
    console.error("Failed to fetch all tree images:", error);
    throw new Error(`Failed to fetch tree images: ${error.message}`);
  }

  return data || [];
}

// ============================================================================
// Tree Audio Operations
// ============================================================================

/**
 * Fetch audio for a specific tree
 * @param treeId - Tree ID
 */
export async function fetchTreeAudio(treeId: number): Promise<TreeAudio | null> {
  const { data, error } = await supabase
    .from("tree_audio")
    .select("*")
    .eq("tree_id", treeId)
    .single();

  if (error) {
    // Audio might not exist for all trees
    if (error.code === "PGRST116") {
      return null;
    }
    console.error(`Failed to fetch audio for tree ${treeId}:`, error);
    throw new Error(`Failed to fetch tree audio: ${error.message}`);
  }

  return data;
}

// ============================================================================
// Combined Operations
// ============================================================================

/**
 * Fetch all trees with their images
 * More efficient than fetching separately
 */
export async function fetchTreesWithImages(): Promise<TreeWithImages[]> {
  const [trees, images] = await Promise.all([
    fetchAllTrees(),
    fetchAllTreeImages(),
  ]);

  // Group images by tree_id
  const imagesByTreeId = images.reduce((acc, image) => {
    if (!acc[image.tree_id]) {
      acc[image.tree_id] = [];
    }
    acc[image.tree_id].push(image);
    return acc;
  }, {} as Record<number, TreeImage[]>);

  // Combine trees with their images and add aliases for backward compatibility
  return trees.map((tree) => {
    const treeImages = imagesByTreeId[tree.id] || [];
    const primaryImage = treeImages.find((img) => img.is_primary) || treeImages[0];
    
    return {
      ...tree,
      lat: tree.latitude || 0,
      lng: tree.longitude || 0,
      latitude: tree.latitude || 0,
      longitude: tree.longitude || 0,
      species: tree.scientific_name,
      imgUrl: primaryImage?.image_url,
      images: treeImages.map((img) => ({
        ...img,
        image_path: img.image_url,
        is_main: img.is_primary,
      })),
    };
  });
}

/**
 * Fetch complete tree details (tree + images + audio)
 * @param treeId - Tree ID
 */
export async function fetchTreeDetails(treeId: number): Promise<TreeDetails> {
  const [tree, images, audio] = await Promise.all([
    fetchTreeById(treeId),
    fetchTreeImages(treeId),
    fetchTreeAudio(treeId),
  ]);

  const primaryImage = images.find((img) => img.is_primary) || images[0];
  
  return {
    ...tree,
    lat: tree.latitude || 0,
    lng: tree.longitude || 0,
    latitude: tree.latitude || 0,
    longitude: tree.longitude || 0,
    species: tree.scientific_name,
    imgUrl: primaryImage?.image_url,
    images: images.map((img) => ({
      ...img,
      image_path: img.image_url,
      is_main: img.is_primary,
    })),
    audio: audio ? { ...audio, audio_path: audio.audio_url } : undefined,
  };
}

// ============================================================================
// Storage Operations (QR Codes)
// ============================================================================

/**
 * Upload QR code image to Supabase storage
 * @param fileName - File name (e.g., "ticket-123.png")
 * @param fileData - Base64 or Blob data
 * @returns Public URL of uploaded file
 */
export async function uploadQRCode(
  fileName: string,
  fileData: string | Blob
): Promise<string> {
  // Convert base64 to blob if needed
  let blob: Blob;
  if (typeof fileData === "string") {
    const base64Data = fileData.split(",")[1];
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    blob = new Blob([byteArray], { type: "image/png" });
  } else {
    blob = fileData;
  }

  // Upload to Supabase storage
  const { data, error } = await supabase.storage
    .from("ticket-qrs")
    .upload(fileName, blob, {
      cacheControl: "3600",
      upsert: true,
    });

  if (error) {
    console.error("Failed to upload QR code:", error);
    throw new Error(`Failed to upload QR code: ${error.message}`);
  }

  // Get public URL
  const { data: publicUrlData } = supabase.storage
    .from("ticket-qrs")
    .getPublicUrl(fileName);

  return publicUrlData.publicUrl;
}

/**
 * Delete QR code from Supabase storage
 * @param fileName - File name to delete
 */
export async function deleteQRCode(fileName: string): Promise<void> {
  const { error } = await supabase.storage
    .from("ticket-qrs")
    .remove([fileName]);

  if (error) {
    console.error("Failed to delete QR code:", error);
    throw new Error(`Failed to delete QR code: ${error.message}`);
  }
}
