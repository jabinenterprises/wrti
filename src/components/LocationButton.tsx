import React from "react";
import { MapPin, RefreshCw, AlertTriangle } from "lucide-react";
import Button from "./Button";

interface UserLocation {
  lat: number;
  lng: number;
}

interface LocationButtonProps {
  userLocation: UserLocation | null;
  onRefresh: () => void;
  error: string | null;
}

const LocationButton: React.FC<LocationButtonProps> = ({
  userLocation,
  onRefresh,
  error,
}) => {
  return (
    <div className="flex items-center space-x-2">
      {error ? (
        <Button
          onClick={onRefresh}
          variant="outline"
          size="sm"
          className="flex gap-1 px-[5px] py-[3px] text-red-600 border-solid border-[1px] border-red-400 rounded-[28px] hover:bg-red-50 focus:outline-[none] focus:ring-0 focus:border-red-400"
        >
          <div className="flex items-center justify-center w-8 h-8 p-1 bg-red-600 rounded-full">
            <AlertTriangle className="fill-white" />
          </div>
          <span className="text-start text-sm mr-2">Enable Location</span>
        </Button>
      ) : userLocation ? (
        <Button
          onClick={onRefresh}
          variant="ghost"
          size="sm"
          className="text-green-600 flex gap-1 border-solid border-green-600 px-[5px] py-0 border-[1px] rounded-[28px] focus:outline-none focus:ring-0"
        >
          <div className="bg-green-600 w-8 h-8 flex items-center justify-center p-1.5 rounded-full">
            <MapPin className="fill-white stroke-green-600 m-0" />
          </div>
          <span className="text-start text-sm mr-1">Location Active</span>
        </Button>
      ) : (
        <Button
          onClick={onRefresh}
          variant="outline"
          size="sm"
          className="flex gap-1 px-[5px] py-[3px] border-solid border-[1px] border-[#6b7280] rounded-[28px] hover:bg-gray-100 focus:outline-[none] focus:ring-0 focus:border-[#6b7280]"
        >
          <div className="flex items-center justify-center w-8 h-8 p-1.5 bg-gray-400 rounded-full">
            <RefreshCw className="stroke-white" />
          </div>
          <span className="text-start text-sm mr-2 text-gray-600">
            Get Location
          </span>
        </Button>
      )}
    </div>
  );
};

export default LocationButton;
