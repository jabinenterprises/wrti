import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { hasValidTicketLocally } from "@/utils/ticketStorage";

/**
 * Lightweight Startup/Splash Screen
 *
 * Features:
 * - Shows only on first app load (one-time per session)
 * - Logo reveal animation with subtle motion
 * - Smart routing: Welcome if ticket exists, Payment if none
 * - No heavy libraries, no performance impact
 * - Clean unmount after completion
 */

const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Check if splash has been shown this session
    const splashShown = sessionStorage.getItem("wrti_splash_shown");

    if (splashShown) {
      // Skip splash, route immediately
      routeUser();
      return;
    }

    // Mark splash as shown for this session
    sessionStorage.setItem("wrti_splash_shown", "true");

    // Show splash for 2 seconds, then fade out
    const timer = setTimeout(() => {
      setFadeOut(true);

      // Route after fade completes
      setTimeout(() => {
        routeUser();
      }, 500);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const routeUser = () => {
    // Check if user has valid ticket
    const hasTicket = hasValidTicketLocally();

    if (hasTicket) {
      navigate("/welcome", { replace: true });
    } else {
      navigate("/landing", { replace: true });
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-100 to-green-50 transition-opacity duration-500 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
      style={{
        willChange: "opacity",
      }}
    >
      {/* Logo Container with Animation */}
      <div
        className="flex flex-col items-center"
        style={{
          animation: "fadeInScale 1s ease-out",
        }}
      >
        {/* Logo */}
        <img
          src="/wrti.svg"
          alt="WRTI Logo"
          className="w-32 h-32 mb-4"
          style={{
            filter: "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))",
          }}
        />

        {/* App Name */}
        <h1
          className="text-3xl font-bold text-green-800 mb-2"
          style={{
            animation: "fadeIn 1.2s ease-out 0.3s both",
          }}
        >
          WRTI Park
        </h1>

        {/* Tagline */}
        <p
          className="text-green-600 text-sm"
          style={{
            animation: "fadeIn 1.2s ease-out 0.6s both",
          }}
        >
          Discover Nature's Wonders
        </p>

        {/* Loading Indicator */}
        <div
          className="mt-8 flex gap-2"
          style={{
            animation: "fadeIn 1s ease-out 1s both",
          }}
        >
          <div
            className="w-2 h-2 bg-green-600 rounded-full"
            style={{
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <div
            className="w-2 h-2 bg-green-600 rounded-full"
            style={{
              animation: "pulse 1.5s ease-in-out 0.2s infinite",
            }}
          />
          <div
            className="w-2 h-2 bg-green-600 rounded-full"
            style={{
              animation: "pulse 1.5s ease-in-out 0.4s infinite",
            }}
          />
        </div>
      </div>

      {/* Inline Keyframe Animations */}
      <style>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 0.3;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
