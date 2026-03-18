import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, RefreshCw, Ticket as TicketIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import TicketCard from "@/components/TicketCard";
import { loadTicketsLocally, saveTicketsLocally } from "@/utils/ticketStorage";
import { fetchUserTickets, type Ticket } from "@/services/mysqlService";
import { getAnonymousUserId } from "@/utils/anonymousUser";

const Tickets: React.FC = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load tickets on mount
  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    setError(null);

    try {
      // Step 1: Load from localStorage immediately
      const localTickets = loadTicketsLocally();
      setTickets(localTickets);

      // Step 2: Try to sync with MySQL in background
      try {
        const anonymousUserId = getAnonymousUserId();
        const remoteTickets = await fetchUserTickets(anonymousUserId);

        if (remoteTickets.length > 0) {
          // Merge remote and local tickets (remote is source of truth)
          const mergedTickets = mergeTickets(localTickets, remoteTickets);
          setTickets(mergedTickets);
          saveTicketsLocally(mergedTickets);
        }
      } catch (syncError) {
        console.warn("Failed to sync with server, using local tickets:", syncError);
        // Continue with local tickets, don't show error to user
      }
    } catch (err) {
      console.error("Failed to load tickets:", err);
      setError("Failed to load your tickets. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setSyncing(true);
    try {
      const anonymousUserId = getAnonymousUserId();
      const remoteTickets = await fetchUserTickets(anonymousUserId);
      
      if (remoteTickets.length > 0) {
        setTickets(remoteTickets);
        saveTicketsLocally(remoteTickets);
      }
    } catch (err) {
      console.error("Failed to refresh tickets:", err);
      setError("Failed to sync tickets from server.");
    } finally {
      setSyncing(false);
    }
  };

  // Merge tickets, preferring remote data
  const mergeTickets = (local: Ticket[], remote: Ticket[]): Ticket[] => {
    const ticketMap = new Map<string, Ticket>();

    // Add local tickets first
    local.forEach((ticket) => {
      ticketMap.set(ticket.ticket_number, ticket);
    });

    // Override with remote tickets (source of truth)
    remote.forEach((ticket) => {
      ticketMap.set(ticket.ticket_number, ticket);
    });

    // Sort by purchase date (newest first)
    return Array.from(ticketMap.values()).sort(
      (a, b) =>
        new Date(b.created_at ?? b.valid_from).getTime() -
        new Date(a.created_at ?? a.valid_from).getTime()
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <p className="text-green-700 font-medium">Loading your tickets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-24 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full bg-white/80 backdrop-blur-sm border-red-200">
          <CardContent className="pt-6 text-center">
            <div className="text-red-500 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Error</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={loadTickets} className="w-full">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="min-h-screen pt-24 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="mb-8 bg-white/80 backdrop-blur-sm border-green-200">
            <CardContent>
              <div className="flex flex-col items-center justify-center text-green-700 py-8">
                <div className="illustration-img flex items-center justify-center">
                  <img
                    src="./illustration.svg"
                    alt="No tickets found"
                    className="w-3/4 max-w-xs"
                  />
                </div>
                <div className="pt-5 text-center">
                  <strong className="text-xl text-gray-800">No Tickets Found</strong>
                  <br />
                  <span className="text-gray-600">
                    You haven't purchased any tickets yet
                  </span>
                  <br />
                  <Button
                    onClick={() => navigate("/payment", {
                      state: { type: "entry", amount: 0 }
                    })}
                    className="mt-6 bg-green-500 hover:bg-green-600"
                  >
                    <TicketIcon className="w-4 h-4 mr-2" />
                    Purchase Tickets
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Tickets</h1>
            <p className="text-gray-600 mt-1">
              {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"} found
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={syncing}
            variant="outline"
            size="sm"
            className="border-green-300"
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${syncing ? "animate-spin" : ""}`}
            />
            {syncing ? "Syncing..." : "Refresh"}
          </Button>
        </div>

        {/* Tickets Grid */}
        <div className="space-y-6">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>

        {/* Info Card */}
        <Card className="mt-8 bg-blue-50/50 backdrop-blur-sm border-blue-200">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <div className="flex-shrink-0">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-1">
                  Your tickets are saved
                </h4>
                <p className="text-sm text-gray-600">
                  All your tickets are automatically saved and will remain accessible
                  even after closing the app. Show your QR code at the park entrance
                  for validation.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Tickets;
