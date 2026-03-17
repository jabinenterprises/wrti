import React from "react";
import { MapPinOff, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LocationPermissionErrorProps {
  onRetry?: () => void;
}

const LocationPermissionError: React.FC<LocationPermissionErrorProps> = ({
  onRetry,
}) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm z-40 p-6">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <MapPinOff className="w-16 h-16 text-orange-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Location Access Required</h2>
        <p className="text-gray-600 mb-6">
          This app needs access to your location to show nearby trees and
          provide navigation.
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
          <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
            <Settings className="w-4 h-4" />
            How to enable location:
          </h3>
          <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
            <li>Open your browser settings</li>
            <li>Find "Site Settings" or "Permissions"</li>
            <li>Allow location access for this site</li>
            <li>Refresh the page</li>
          </ol>
        </div>

        {onRetry && (
          <Button onClick={onRetry} className="w-full" size="lg">
            Try Again
          </Button>
        )}
      </div>
    </div>
  );
};

export default LocationPermissionError;
