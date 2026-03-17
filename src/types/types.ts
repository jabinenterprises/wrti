

// Re-export from service layer for consistency
export type { TreeImage, Tree, TreeAudio } from "@/services/supabaseService";



export interface UserLocation {
  lat: number;
  lng: number;
}

export interface PaginationState {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface NavigationState {
  mode: "explore" | "tree-navigation";
  treeId?: number;
}

export interface Element {
  id: number;
  colorDeep: string;
  colorLite: string;
  mainText: string;
  subText: string;
  shadow: string;
  mobileShadow: string;
  bgImg: string;
}

export interface Attendee {
  name: string;
  email: string;
  phone: string;
  type: string;
}
