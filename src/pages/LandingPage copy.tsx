// import React from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Clock,
  Users,
  Leaf,
  TreePine,
  AudioLines,
  Map,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Button from "@/components/Button";

const LandingPage = () => {
  const navigate = useNavigate();

  const handlePayment = (type: "entry" | "event", eventId?: string) => {
    navigate("/payment", {
      state: {
        type,
        eventId,
        amount: type === "entry" ? 1000 : 0,
      },
    });
  };

  return (
    <div className="min-h-screen pt-5 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to WRTI Botanical Garden For Your Interactive Garden
            Experience
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Discover the hidden stories of our ancient trees through an
            immersive digital journey. Each tree has a tale to tell, you're
            invited to listen to their stories and have fun, because every path
            leads to wonder.
          </p>
        </div>

        {/* Park Info Card */}
        <Card className="mb-8 bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center text-green-800">
              <Leaf className="mr-2" />
              About the forest
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-sm text-green-700">
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-2" />
                <span>Naivasha</span>
              </div>
              <div>
                <strong>Opening Hours:</strong> 6 AM - 7 PM
              </div>
              <div>
                <strong>Tree story audio language(s):</strong> English
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Park Info Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-green-100">
            <div className="flex items-center space-x-3 mb-3">
              <MapPin className="h-6 w-6 text-green-600" />
              <h3 className="font-semibold text-gray-900">Location</h3>
            </div>
            <p className="text-gray-600">
              Ancient forest preserve with over 200 documented tree species
            </p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-green-100">
            <div className="flex items-center space-x-3 mb-3">
              <Clock className="h-6 w-6 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Duration</h3>
            </div>
            <p className="text-gray-600">
              Self-guided tour, typically 1-3 hours depending on your pace
            </p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-green-100">
            <div className="flex items-center space-x-3 mb-3">
              <Users className="h-6 w-6 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Experience</h3>
            </div>
            <p className="text-gray-600">
              Interactive map, audio guides, and detailed tree information
            </p>
          </div>
        </div>

        {/* Entry Options */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Regular Entry */}
          <Card className="bg-white/90 backdrop-blur-sm border-green-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-green-800">Regular Entry</CardTitle>
              <CardDescription>
                Explore the park at your own pace with our interactive tree map
                and audio guides.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-bold text-green-600">
                  KES 100
                </span>
                <Badge variant="secondary">Per Person</Badge>
              </div>
              <ul className="text-sm text-green-700 mb-4 space-y-1">
                <li>• Gains you access to all tree locations</li>
                <li>• Audio guides for all trees</li>
                <li>• Interactive map with geolocation</li>
                <li>• Historical information</li>
              </ul>
              <Button
                onClick={() => handlePayment("entry")}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Purchase Entry Ticket
              </Button>
            </CardContent>
          </Card>

          {/* Special Events */}
          <Card className="bg-white/90 backdrop-blur-sm border-green-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-green-800 flex items-center">
                {/* <Calendar className="mr-2" /> */}
                Special Offers
              </CardTitle>
              <CardDescription>
                Offers may include joining our guided tours and special events
                for an enhanced experience.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4 text-green-600">
                No special offers at this time
              </div>
            </CardContent>
            {/* <CardContent>
              {loading ? (
                <div className="text-center py-4">Loading events...</div>
              ) : events.length > 0 ? (
                <div className="space-y-4">
                  {events.slice(0, 2).map((event) => (
                    <div key={event.id} className="border-l-4 border-green-500 pl-4">
                      <h4 className="font-semibold text-green-800">{event.name}</h4>
                      <p className="text-sm text-green-600 mb-2">{event.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-green-600">
                          {new Date(event.date).toLocaleDateString()}
                        </span>
                        <span className="font-bold text-green-600">
                          ${(event.price / 100).toFixed(2)}
                        </span>
                      </div>
                      <Button 
                        size="sm"
                        className="mt-2 bg-emerald-600 hover:bg-emerald-700"
                      >
                        Book Event
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-green-600">
                  No upcoming events at this time
                </div>
              )}
            </CardContent> */}
          </Card>
        </div>

        {/* Features */}
        <Card className="bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="text-green-800">
              What You'll Discover
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TreePine className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-green-800 mb-2">
                  Ancient Trees
                </h3>
                <p className="text-sm text-green-600">
                  Learn about trees that have stood for centuries, each with
                  unique stories and historical significance.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Map className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-green-800 mb-2">
                  Interactive Map
                </h3>
                <p className="text-sm text-green-600">
                  Navigate the park with real-time location tracking and
                  discover nearby trees on your mobile device.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <AudioLines className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-green-800 mb-2">
                  Audio Stories
                </h3>
                <p className="text-sm text-green-600">
                  Listen to professionally narrated stories about each tree's
                  history, ecology, and cultural importance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LandingPage;
