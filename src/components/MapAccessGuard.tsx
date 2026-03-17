import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Lock, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  hasValidTicketLocally,
  loadTicketsLocally,
} from "@/utils/ticketStorage";
import { hasValidTicket, fetchUserTickets } from "@/services/mysqlService";
import { getAnonymousUserId } from "@/utils/anonymousUser";

interface MapAccessGuardProps {
  children: React.ReactNode;
}

const MapAccessGuard: React.FC<MapAccessGuardProps> = ({ children }) => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    setChecking(true);
    setError(null);

    try {
      // Step 1: Quick check - do we have any valid tickets locally?
      const hasLocalTicket = hasValidTicketLocally();

      if (hasLocalTicket) {
        // Step 2: Verify with backend when online
        try {
          const anonymousUserId = getAnonymousUserId();
          const hasRemoteTicket = await hasValidTicket(anonymousUserId);

          if (hasRemoteTicket) {
            setHasAccess(true);
          } else {
            // Local ticket exists but backend says no - might be expired or invalid
            setHasAccess(false);
            setError(
              "Your ticket could not be verified. Please check your internet connection or purchase a new ticket.",
            );
          }
        } catch (backendError) {
          console.warn(
            "Backend validation failed, using local ticket:",
            backendError,
          );
          // If backend is unreachable, trust local ticket
          setHasAccess(true);
        }
      } else {
        // No local ticket - definitely no access
        setHasAccess(false);
      }
    } catch (err) {
      console.error("Access check failed:", err);
      setError("Failed to verify access. Please try again.");
      setHasAccess(false);
    } finally {
      setChecking(false);
    }
  };

  if (checking) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <p className="text-green-700 font-medium">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
        <Card className="max-w-md w-full bg-white/90 backdrop-blur-sm border-orange-200 shadow-xl">
          <CardContent className="pt-8 pb-6">
            <div className="text-center">
              <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-10 h-10 text-orange-600" />
              </div>

              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Ticket Required
              </h2>

              <p className="text-gray-600 mb-6">
                {error ||
                  "You need a valid ticket to access the map. Purchase a ticket to explore the park and discover amazing trees!"}
              </p>

              <div className="space-y-3">
                <Button
                  onClick={() =>
                    navigate("/payment", {
                      state: { type: "entry", amount: 0 },
                    })
                  }
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
                  size="lg"
                >
                  <Ticket className="w-5 h-5 mr-2" />
                  Purchase Ticket
                </Button>

                <Button
                  onClick={() => navigate("/tickets")}
                  variant="outline"
                  className="w-full border-gray-300"
                  size="lg"
                >
                  View My Tickets
                </Button>

                <Button
                  onClick={checkAccess}
                  variant="ghost"
                  className="w-full text-gray-600"
                  size="sm"
                >
                  Retry Verification
                </Button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  Already have a ticket? Make sure you're online and try
                  refreshing.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Access granted - render the map
  return <>{children}</>;
};

export default MapAccessGuard;
