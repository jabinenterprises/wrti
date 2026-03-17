import React from "react";
import { Loader2, MapPin } from "lucide-react";

interface MapLoadingStateProps {
  message?: string;
}

const MapLoadingState: React.FC<MapLoadingStateProps> = ({
  message = "Loading map...",
}) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm z-50">
      <div className="flex flex-col items-center gap-4 p-8 rounded-lg bg-white shadow-lg">
        <div className="relative">
          <MapPin className="w-12 h-12 text-green-600" />
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin absolute -top-1 -right-1" />
        </div>
        <p className="text-lg font-medium text-gray-700">{message}</p>
        <p className="text-sm text-gray-500">Please wait...</p>
      </div>
    </div>
  );
};

export default MapLoadingState;
