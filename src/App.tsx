// RESTORED - Full App.tsx with lucide-react fix applied

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@radix-ui/react-tooltip";

// Layout components
import PageLayout from "./components/layout/PageLayout";

// context providers
import { LocationProvider } from "./contexts/LocationContext";
import { RouteProvider } from "./contexts/RouteContext";
import { ToastProvider } from "./contexts/ToastContext";
import { LightValueProvider } from "./contexts/ThemeContext";
import { ProfileValueProvider } from "./contexts/RouteProfileContext";

// pages
import LandingPage from "./pages/LandingPage";
import PaymentPage from "./pages/PaymentPage";
import PaymentSuccess from "./pages/PaymentSuccess";
import MapPage from "./pages/MapPage";
import Tickets from "./pages/Tickets";
import Profile from "./pages/Profile";
import PersonalInfo from "./pages/PersonalInfo";
import Trees from "./pages/Trees";
import TreeDetails from "./pages/TreeDetails";
import About from "./pages/About";
import Support from "./pages/Support";
import PayTest from "./pages/PayTest";

import SplashScreen from "./pages/SplashScreen";
import SubSplash from "./pages/SubSplash";
import GlobalErrorBoundary from "./components/GlobalErrorBoundary";

import "./App.css";

function App() {
  return (
    <GlobalErrorBoundary>
      <LocationProvider>
      <RouteProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <LightValueProvider>
            <ProfileValueProvider>
              <ToastProvider>
                <Router>
                  <Routes>
                    {/* Splash screen as entry point */}
                    <Route index element={<SplashScreen />} />
                    
                    <Route path="/" element={<PageLayout />}>
                      <Route path="/landing" element={<LandingPage />} />
                      <Route path="/payment" element={<PaymentPage />} />
                      <Route
                        path="/payment-successful"
                        element={<PaymentSuccess />}
                      />
                      <Route path="/map" element={<MapPage />} />
                      <Route path="/tickets" element={<Tickets />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/personal-info" element={<PersonalInfo />} />
                      <Route path="/about-us" element={<About />} />
                      <Route path="/trees" element={<Trees />} />
                      <Route path="/trees/:id" element={<TreeDetails />} />
                      <Route path="/support" element={<Support />} />
                    </Route>

                    <Route path="pay" element={<PayTest />} />
                    <Route path="/welcome" element={<SubSplash />} />
                  </Routes>
                </Router>
              </ToastProvider>
            </ProfileValueProvider>
          </LightValueProvider>
        </TooltipProvider>
      </RouteProvider>
    </LocationProvider>
    </GlobalErrorBoundary>
  );
}

export default App;
