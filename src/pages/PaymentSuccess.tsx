import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import TicketCard from "@/components/TicketCard";
import type { Ticket } from "@/services/mysqlService";
import { loadTicketsLocally } from "@/utils/ticketStorage";

interface PaymentSuccessState {
  tickets?: Ticket[];
}

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as PaymentSuccessState;

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const count = 200;
  const defaults = {
    origin: { y: 0.7 },
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Load tickets from state or localStorage
  useEffect(() => {
    if (state?.tickets && state.tickets.length > 0) {
      setTickets(state.tickets);
      setLoading(false);
    } else {
      // Fallback: load most recent tickets from localStorage
      const localTickets = loadTicketsLocally();
      if (localTickets.length > 0) {
        // Show only the most recent purchase (tickets from last 5 minutes)
        const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
        const recentTickets = localTickets.filter(
          (t) => new Date(t.purchase_date).getTime() > fiveMinutesAgo
        );
        setTickets(recentTickets);
      }
      setLoading(false);
    }
  }, [state]);

  // Trigger confetti animation
  useEffect(() => {
    if (tickets.length > 0) {
      setTimeout(() => {
        fire(0.25, {
          spread: 26,
          startVelocity: 55,
        });
        fire(0.2, {
          spread: 60,
        });
        fire(0.35, {
          spread: 100,
          decay: 0.91,
          scalar: 0.8,
        });
        fire(0.1, {
          spread: 120,
          startVelocity: 25,
          decay: 0.92,
          scalar: 1.2,
        });
        fire(0.1, {
          spread: 120,
          startVelocity: 45,
        });
      }, 500);
    }
  }, [tickets]);

  const fire = (particleRatio: number, opts: any) => {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <p className="text-green-700 font-medium">Loading your tickets...</p>
        </div>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            No Tickets Found
          </h2>
          <p className="text-gray-600 mb-6">
            We couldn't find any recent tickets. Please complete a payment first.
          </p>
          <Button onClick={() => navigate("/payment")} className="w-full">
            Make a Payment
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:pt-20 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 to-emerald-100">
      {/* Success Animation */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center w-full">
          <DotLottieReact
            src="https://lottie.host/9b0da680-b6b3-4284-a09b-95549b6bcca5/231PkqpKvT.lottie"
            autoplay
            loop={false}
            className="w-60 h-auto"
          />
          <h3 className="font-extrabold text-green-600 text-2xl m-0 p-0">
            Payment Successful!
          </h3>
          <p className="text-gray-600 mt-2">
            {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"} issued
          </p>
        </div>
      </div>

      {/* Tickets Section */}
      <div className="container mx-auto px-4 pb-8">
        <div className="max-w-2xl mx-auto">
          <h3 className="text-center font-semibold text-xl text-gray-800 mb-6">
            Your {tickets.length === 1 ? "Ticket" : "Tickets"}
          </h3>

          <div className="space-y-6">
            {tickets.map((ticket, index) => (
              <TicketCard key={ticket.id || index} ticket={ticket} />
            ))}
          </div>
        </div>
      </div>

      {/* Proceed Button */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <Button
            className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg font-semibold"
            onClick={() => navigate("/welcome")}
          >
            Proceed to Welcome Page
            <ArrowRight className="ml-2" />
          </Button>
          <p className="text-center text-sm text-gray-600 mt-4">
            You can view your tickets anytime from the Tickets page
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
