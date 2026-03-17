import React, { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  ChevronUp,
  MessageCircleQuestion,
  MapPin,
  Search,
  ArrowLeft,
  Plus,
  Headphones,
  Volume2,
  Pause,
  Play,
  Share,
  ChevronRight,
  Ellipsis,
  Save,
  Bike,
  CarFront,
  Footprints,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
// import { Badge } from "./ui/badge";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

import { FreeMode, Scrollbar, Mousewheel } from "swiper/modules";

import { useLightTheme } from "@/contexts/ThemeContext";

import { useTreeDetails } from "./hook/useTreeDetails";
import { useTreesWithImages } from "./hook/useTreesWithImages";

import { useLocation as useLoc } from "@/contexts/LocationContext";

import { useRouteProfile } from "@/contexts/RouteProfileContext";

import { useRoute } from "@/contexts/RouteContext";

import type { Tree } from "@/types/types";

interface TreeDistance extends Tree {
  distanceKm: number;
}

interface BottomSheetProps {
  onHeightChange?: (height: string) => void;
  map: mapboxgl.Map | null;
}

interface ActionBtns {
  id: number;
  text: string;
  icon: React.ReactNode;
  action: () => void;
  bgColor: string;
  color: string;
}

interface FormattedDistance {
  value: string;
  unit: "m" | "km";
  original: number;
}

type SheetState = "collapsed" | "quarter" | "half" | "expanded" | "closed";

const BottomSheet = ({ onHeightChange, map }: BottomSheetProps) => {
  const [sheetState, setSheetState] = useState<SheetState>("collapsed");
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const { userLocation } = useLoc();

  const { lightState, setLightState, mapStyle, setMapStyle } = useLightTheme();

  const { routeProfileState, setRouteOptionState } = useRouteProfile();

  const { steps, dist } = useRoute();

  const [closestTrees, setClosestTrees] = useState<TreeDistance[]>([]);
  const [selectedTreeDist, setSelectedTreeDist] = useState("");
  const [selectedTreeUnit, setSelectedTreeUnit] = useState("");
  const [optSeleceted, setOptSeleceted] = useState(false);
  const { trees, getMainImage } = useTreesWithImages();

  const navigate = useNavigate();

  const [locateTreeId, setLocateTreeId] = useState(0);

  const [searchParams] = useSearchParams();
  const treeId = searchParams.get("treeId");
  const navigateToTree = searchParams.get("navigate") === "true";
  const isTreeNavigationMode = Boolean(treeId && navigateToTree);
  const findTree = searchParams.get("navigate") === "false";
  const isTreeViewMode = Boolean(treeId && findTree);
  // const { tree, images, mainImage, audio, loading } = useTreeDetails(
  //   treeId?.toString()
  // );

  const audioRef = useRef<HTMLAudioElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [iSVIsible, setISVIsible] = useState(false);
  const [routeProfileIsVisible, setRouteProfileIsVisible] = useState(false);

  const { tree, images, audio } = useTreeDetails(treeId?.toString());
  const coords: [number, number] = [tree?.lng!, tree?.lat!];

  const lightThemes = ["dawn", "day", "dusk", "night"] as const;

  const stylings = ["standard", "standard-satellite"] as const;

  // const routeProfileOptions = ["walking", "cycling", "driving"] as const;
  const routeProfileOptions = ["walking"] as const;

  const actionBtns: ActionBtns[] = [
    {
      id: 1,
      text: "Locate",
      icon: <MapPin className="w-4 h-4" />,
      action: () => {
        handleFindOnMap();
      },
      bgColor: "#22c55e ",
      color: "#ffffff",
    },
    {
      id: 2,
      text: "Share",
      icon: <Share className="w-5 h-5" />,
      action: () => {
        revealRouteProfile();
      },
      bgColor: "#86efac",
      color: "#374151",
    },
    {
      id: 3,
      text: "Post",
      icon: <Plus className="w-5 h-5" />,
      action: () => {},
      bgColor: "#86efac",
      color: "#374151",
    },
    {
      id: 3,
      text: "Save",
      icon: <Save className="w-5 h-5" />,
      action: () => {},
      bgColor: "#86efac",
      color: "#374151",
    },
    {
      id: 3,
      text: "More",
      icon: <Ellipsis className="w-5 h-5" />,
      action: () => {},
      bgColor: "#86efac",
      color: "#374151",
    },
    {
      id: 4,
      text: "",
      icon: "",
      action: () => {},
      bgColor: "transparent",
      color: "",
    },
  ];

  // console.log(actionBtns);

  const heights = {
    collapsed: "15vh",
    quarter: "25vh",
    half: "50vh",
    expanded: "70vh",
    closed: "0vh",
  };

  console.log(isTreeNavigationMode);
  console.log(coords);
  // console.log("sheetState: ", sheetState);

  useEffect(() => {
    if (isTreeNavigationMode) {
      setRouteProfileIsVisible(true);
    } else {
      setRouteProfileIsVisible(false);
    }
  }, [isTreeNavigationMode]);

  useEffect(() => {
    if (sheetState === "collapsed") {
      setOptSeleceted(false);
    }
  }, [sheetState]);

  useEffect(() => {
    if (!userLocation) return;

    // const sorted = [...trees].sort(
    //   (a, b) =>
    //     distanceInKm([userLocation.lat, userLocation.lng], [a.lat, a.lng]) -
    //     distanceInKm([userLocation.lat, userLocation.lng], [b.lat, b.lng])
    // );

    // setClosestTrees(sorted.slice(0, 6));

    const sorted = trees
      .map((tree) => ({
        ...tree,
        distanceKm: distanceInKm(
          [userLocation.lat, userLocation.lng],
          [tree.lat, tree.lng]
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 6);

    setClosestTrees(sorted);
  }, [userLocation, trees]);

  useEffect(() => {
    if (!userLocation) return;

    const treeDist = formatDistance(dist);

    // const treeDist = distanceInKm(
    //   [userLocation.lat, userLocation.lng],
    //   [tree?.lat!, tree?.lng!]
    // );

    setSelectedTreeDist(treeDist.value);
    setSelectedTreeUnit(treeDist.unit);
  }, [userLocation, tree]);

  const distanceInKm = (a: [number, number], b: [number, number]) => {
    const R = 6371;
    const [lon1, lat1] = a;
    const [lon2, lat2] = b;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const hav =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(deg2rad(lat1)) *
        Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(hav), Math.sqrt(1 - hav));
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setStartY(touch.clientY);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setCurrentY(touch.clientY);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const deltaY = currentY - startY;
    const threshold = 50;

    if (Math.abs(deltaY) > threshold) {
      if (deltaY > 0) {
        if (sheetState === "expanded") setSheetState("half");
        else if (sheetState === "half") setSheetState("collapsed");
      } else {
        if (sheetState === "collapsed") setSheetState("half");
        else if (sheetState === "half") setSheetState("expanded");
      }
    }

    setStartY(0);
    setCurrentY(0);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setStartY(e.clientY);
    setIsDragging(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    setCurrentY(e.clientY);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const deltaY = currentY - startY;
    const threshold = 50;

    if (Math.abs(deltaY) > threshold) {
      if (deltaY > 0) {
        if (sheetState === "expanded") setSheetState("half");
        else if (sheetState === "half") setSheetState("collapsed");
      } else {
        if (sheetState === "collapsed") setSheetState("half");
        else if (sheetState === "half") setSheetState("expanded");
      }
    }

    setStartY(0);
    setCurrentY(0);
  };

  const handleTreeClick = (id: number) => {
    // if (locateTreeId === 0) {
    setLocateTreeId(id);
    setOptSeleceted(true);
    // }
    console.log("locateTreeId: ", locateTreeId);
  };

  const handleFindOnMap = () => {
    if (!locateTreeId || locateTreeId === 0) return;

    navigate(`/map?treeId=${locateTreeId}&navigate=true`);
    setSheetState("collapsed");
    setRouteProfileIsVisible(true);
  };

  const handleBackToMap = () => {
    if (!map) return;

    navigate("/map");

    map.flyTo({
      center: [userLocation?.lng!, userLocation?.lat!],
      zoom: 16,
      essential: true,
    });

    setSheetState("half");
  };

  // useEffect(() => {
  //   if(isTreeNavigationMode || isTreeViewMode){
  //     handleTreeClick(treeId)
  //   }
  // }, [third])

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, currentY, startY]);

  useEffect(() => {
    if (onHeightChange) {
      onHeightChange(heights[sheetState]);
    }
  }, [sheetState]);

  const handleOpenPlayAudio = () => {
    setISVIsible(!iSVIsible);
  };

  // const handleAddMarker = () => {
  //   if (!locateTreeId || locateTreeId === 0) return;

  //   navigate(`/map?treeId=${locateTreeId}&navigate=false`);
  //   setSheetState("half");
  // };

  const revealRouteProfile = () => {
    setRouteProfileIsVisible(!routeProfileIsVisible);
  };

  // const formatDistance = (meters: number): string => {
  //   if (meters >= 1000) {
  //     const kilometers = meters / 1000;
  //     return `${kilometers.toFixed(2)} km`;
  //   } else {
  //     return `${meters.toFixed(2)} m`;
  //   }
  // };

  const formatDuration = (seconds: number): string => {
    if (seconds < 60) {
      return `${seconds.toFixed(0)} sec`;
    } else if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return `${minutes} min ${remainingSeconds.toFixed(0)} sec`;
    } else {
      const hours = Math.floor(seconds / 3600);
      const remainingMinutes = Math.floor((seconds % 3600) / 60);
      return `${hours} hr ${remainingMinutes} min`;
    }
  };

  const formatDistance = (meters: number): FormattedDistance => {
    if (meters >= 1000) {
      const kilometers = meters / 1000;
      return {
        value: kilometers.toFixed(2),
        unit: "km",
        original: meters,
      };
    } else {
      return {
        value: meters.toFixed(2),
        unit: "m",
        original: meters,
      };
    }
  };

  // ===================================================================
  useEffect(() => {
    const playback = audioRef.current;
    if (!playback) return;

    const updateTime = () => setCurrentTime(playback.currentTime);
    const updateDuration = () => setDuration(playback.duration);

    playback.addEventListener("timeupdate", updateTime);
    playback.addEventListener("loadedmetadata", updateDuration);
    playback.addEventListener("ended", () => setIsPlaying(false));

    return () => {
      playback.removeEventListener("timeupdate", updateTime);
      playback.removeEventListener("loadedmetadata", updateDuration);
      playback.removeEventListener("ended", () => setIsPlaying(false));
    };
  }, [tree]);

  const togglePlayPause = () => {
    const playback = audioRef.current;
    if (!playback) return;

    if (isPlaying) {
      playback.pause();
    } else {
      playback.play();
    }
    setIsPlaying(!isPlaying);
  };

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const playback = audioRef.current;
    if (!playback) return;

    const newTime = (parseFloat(e.target.value) / 100) * duration;
    playback.currentTime = newTime;
    setCurrentTime(newTime);
  };
  // ===================================================================

  return (
    <>
      <div
        ref={sheetRef}
        className="fixed bottom-0 left-0 right-0 z-[10] bg-white rounded-t-3xl shadow-2xl transition-all duration-300 ease-out flex flex-col pb-20 bottomSheet max-w-[100vw]"
        style={{
          height: heights[sheetState],
          transform: isDragging
            ? `translateY(${Math.max(0, currentY - startY)}px)`
            : "translateY(0)",
        }}
      >
        <div
          className="w-full px-4 py-3 pb-10 cursor-grab active:cursor-grabbing bg-transparent"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
        >
          <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto" />
        </div>

        <div
          ref={contentRef}
          className="overflow-y-auto px-6 pb-6 h-full"
          style={{ maxHeight: "calc(100% - 48px)" }}
        >
          {isTreeNavigationMode || isTreeViewMode ? (
            <>
              <div className="">
                <div className="flex items-start justify-between mb-4 border-b border-slate-200 relative">
                  <div className="flex flex-1 items-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-0 m-0 focus:bg-transparent"
                      onClick={handleBackToMap}
                    >
                      <ArrowLeft className="font-bold text-xl" />{" "}
                      <p className="text-lg font-semibold text-slate-900">
                        Back
                      </p>
                    </Button>
                  </div>
                  {/* <button
                  onClick={() =>
                    setSheetState(
                      sheetState === "expanded" ? "collapsed" : "expanded"
                    )
                  }
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <ChevronUp
                    className={`w-5 h-5 text-slate-600 transition-transform duration-300 ${
                      sheetState === "expanded" ? "rotate-180" : ""
                    }`}
                  />
                </button> */}
                </div>

                <div className="">
                  <div className="flex">
                    <div className="flex flex-col w-[80%]">
                      <h3 className="text-xl font-bold">{tree?.common_name}</h3>
                      <p className="text-lg">
                        Species:{" "}
                        <span className="font-semibold">{tree?.species}</span>
                      </p>
                      <p className="text-lg">
                        Family:{" "}
                        <span className="font-semibold">{tree?.family}</span>
                      </p>
                    </div>

                    <div className="w-[20%] flex flex-col items-center justify-center">
                      <div className="text-center gap-0">
                        <h3 className="font-bold text-2xl">
                          {selectedTreeDist}
                          <span className="text-sm">{selectedTreeUnit}</span>
                        </h3>
                        <p className="text-xs font-medium text-gray-400">
                          away
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3">
                    {/* <button className="flex gap-3 bg-green-300 py-3 px-5 rounded-[30px] text-gray-700">
                      <Share /> <p className="font-bold">Share</p>
                    </button> */}

                    <div className="my-2">
                      <Swiper
                        slidesPerView={4}
                        centeredSlides={false}
                        spaceBetween={30}
                        grabCursor={true}
                        className="mySwiper"
                      >
                        {actionBtns.map((actn) => (
                          <SwiperSlide className="">
                            <button
                              style={{
                                backgroundColor: actn.bgColor,
                                color: actn.color,
                              }}
                              className={`flex items-center gap-1 py-2 px-3 rounded-[30px] text-gray-700 max-w-fit`}
                              onClick={actn.action}
                            >
                              {actn.icon}{" "}
                              <p className="font-semibold text-sm">
                                {actn.text}
                              </p>
                            </button>
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </div>

                    <AnimatePresence>
                      {routeProfileIsVisible && (
                        <motion.div
                          className="my-3"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          style={{ overflow: "hidden" }}
                        >
                          <div className="flex gap-0">
                            {routeProfileOptions.map((rpo) => (
                              <div
                                className={`flex items-end justify-center gap-1 border-gray-400 border-b pb-2 ${
                                  rpo === routeProfileState
                                    ? "border-b-[3px]"
                                    : ""
                                } w-[80px]`}
                                onClick={() => setRouteOptionState(rpo)}
                              >
                                {rpo === "walking" ? (
                                  <>
                                    <Footprints className="w-5 h-5" />
                                  </>
                                ) : rpo === "cycling" ? (
                                  <>
                                    <Bike className="w-5 h-5" />
                                  </>
                                ) : (
                                  <>
                                    <CarFront className="w-5 h-5" />
                                  </>
                                )}{" "}
                                <p className="font-medium text-sm">{rpo}</p>
                              </div>
                            ))}
                            {/* <div className="flex items-end justify-center gap-1 border-b-[5px] w-[80px]">
                              <Bike className="w-5 h-5" />{" "}
                              <p className="font-medium text-sm">walking</p>
                            </div>
                            <div className="flex items-end justify-center gap-1 border-b-[5px] w-[80px]">
                              <Bike className="w-5 h-5" />{" "}
                              <p className="font-medium text-sm">driving</p>
                            </div> */}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="my-5">
                      {images.length > 0 ? (
                        <Swiper
                          slidesPerView={"auto"}
                          centeredSlides={false}
                          spaceBetween={5}
                          pagination={{
                            clickable: true,
                          }}
                          className="mySwiper"
                        >
                          {images.map((img) => (
                            <SwiperSlide className="">
                              <img
                                src={img.image_path}
                                alt={tree?.common_name}
                                className="max-h-[200px] w-auto"
                                loading="lazy"
                              />
                            </SwiperSlide>
                          ))}
                        </Swiper>
                      ) : (
                        <div className="">
                          <div className="w-full h-[150px] bg-green-300 rounded-[10px] flex flex-col items-center justify-center">
                            <div className="w-[50px] h-[50px] bg-gray-400 rounded-[50%]">
                              <Plus className="w-full h-full text-white" />
                            </div>
                            <p className="text-sm font-normal mt-2 text-muted-foreground">
                              Add Images
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col">
                      <div className="w-full">
                        <Button
                          className="w-full bg-green-700 text-white font-bold"
                          onClick={handleOpenPlayAudio}
                        >
                          <Headphones className="" />
                          Listen To Audio
                        </Button>
                      </div>
                      {iSVIsible && (
                        <div className="">
                          <div className="flex items-center space-x-2 my-4">
                            <Volume2 className="h-5 w-5 text-green-600" />
                            <h3 className="text-base font-medium text-gray-900">
                              Audio Guide
                            </h3>
                          </div>

                          <div className="flex items-center space-x-4">
                            <Button
                              onClick={togglePlayPause}
                              className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-full"
                            >
                              {isPlaying ? (
                                <Pause className="h-6 w-6" />
                              ) : (
                                <Play className="h-6 w-6" />
                              )}
                            </Button>

                            <div className="flex-1">
                              <div className="flex items-center space-x-3">
                                <span className="text-sm text-gray-600 min-w-0">
                                  {formatTime(currentTime)}
                                </span>

                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  value={
                                    duration
                                      ? (currentTime / duration) * 100
                                      : 0
                                  }
                                  onChange={handleSeek}
                                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />

                                <span className="text-sm text-gray-600 min-w-0">
                                  {formatTime(duration)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <audio
                            ref={audioRef}
                            src={audio?.audio_url}
                            preload="metadata"
                          />
                        </div>
                      )}
                      <p className="mt-5 font-normal text-base">
                        {tree?.description}
                      </p>
                    </div>

                    <div className="w-full border border-gray-300 my-5"></div>

                    <div className="">
                      <h3 className="font-semibold mb-2">
                        Other Near By Trees
                        <div className="flex gap-2 h-[250px]">
                          <Swiper
                            direction={"horizontal"}
                            slidesPerView={2}
                            spaceBetween={30}
                            freeMode={true}
                            mousewheel={true}
                            modules={[FreeMode, Scrollbar, Mousewheel]}
                            className="mySwiper"
                          >
                            {closestTrees.map((clts) => {
                              const mainImage = getMainImage(clts.id);
                              return (
                                <SwiperSlide className="p-0 m-0" key={clts.id}>
                                  <Card
                                    key={clts.id}
                                    className="cursor-pointer hover:shadow-md transition-shadow h-full max-h-full"
                                  >
                                    <CardContent className="p-4">
                                      <div className="aspect-video bg-muted rounded-lg mb-4 flex items-center justify-center max-h-80 w-full">
                                        {/* <span className="text-muted-foreground">Tree Image</span> */}
                                        {mainImage?.is_main ? (
                                          <img
                                            src={mainImage.image_path}
                                            alt={clts.common_name}
                                            className="max-w-full max-h-full"
                                            loading="lazy"
                                          />
                                        ) : (
                                          <img
                                            src="/tree.png"
                                            alt="tree silhouette"
                                            className="max-w-full max-h-full"
                                            loading="lazy"
                                          />
                                        )}
                                      </div>
                                      <div className="space-y-2">
                                        <div className="flex gap-0 items-center">
                                          <div className="w-[70%]">
                                            <h3 className="font-semibold truncate">
                                              {clts.common_name}
                                            </h3>
                                          </div>
                                          <div className="w-[30%]">
                                            <div className="w-[40px] h-[40px] rounded-[50%]  flex flex-col items-center justify-center gap-0">
                                              <p className="font-bold text-[12px]">
                                                {clts.distanceKm.toFixed(2)}
                                                <span className="text-[10px]">
                                                  km
                                                </span>
                                              </p>
                                              <p className="text-xs">away</p>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="flex gap-2">
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="flex-1 mt-4 bg-green-500 text-white"
                                            onClick={() =>
                                              navigate(`/trees/${clts.id}`)
                                            }
                                          >
                                            View Details{" "}
                                            <ChevronRight className="w-5 h-5 font-bold" />
                                          </Button>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </SwiperSlide>
                              );
                            })}
                          </Swiper>
                        </div>
                      </h3>
                    </div>

                    <div className="w-full border border-gray-300 my-5"></div>

                    <div className="">
                      <h3 className="font-semibold mb-2">Lighting Theme:</h3>
                      <div className="flex gap-2">
                        <Swiper
                          direction={"horizontal"}
                          slidesPerView={3}
                          spaceBetween={0}
                          freeMode={true}
                          mousewheel={true}
                          modules={[FreeMode, Scrollbar, Mousewheel]}
                          className="mySwiper"
                        >
                          {lightThemes.map((thm) => (
                            <SwiperSlide className="p-0 m-0 block max-w-[90px]">
                              <button
                                key={thm}
                                // disabled={thm === lightState}
                                onClick={() => setLightState(thm)}
                                className={`${
                                  thm === lightState
                                    ? "border-[2px] border-green-600 font-semibold"
                                    : "font-normal"
                                } bg-green-200 rounded-[10px] w-20 h-12 capitalize`}
                              >
                                {thm}
                              </button>
                            </SwiperSlide>
                          ))}
                        </Swiper>
                      </div>
                    </div>

                    <div className="my-5">
                      <h3 className="font-semibold mb-2">Theme:</h3>
                      <div className="flex gap-2">
                        {stylings.map((stl) => (
                          <button
                            key={stl}
                            // disabled={stl === mapStyle}
                            onClick={() => setMapStyle(stl)}
                            className={`${
                              stl === mapStyle
                                ? "border-[2px] border-green-500"
                                : ""
                            } bg-gray-300 rounded-[10px] w-20 h-20 capitalize`}
                          >
                            {stl === "standard-satellite"
                              ? "standard satellite"
                              : stl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="my-5">
                      <h3 className="font-semibold mb-2">Steps:</h3>
                      <div className="relative overflow-y-hidden h-[300px] mb-5 transition-all duration-300 ease-out">
                        <div
                          className="overflow-y-auto pb-5 space-y-4 bg-gray-0"
                          style={{ maxHeight: "100%" }}
                        >
                          {steps.map((step) => {
                            const dist = formatDistance(step.distance);
                            return (
                              <div className="w-full h-[120px] border-b relative flex items-center my-2">
                                <div className="">
                                  <h3 className="text-base font-medium ">
                                    {step.maneuver.instruction}
                                  </h3>
                                  <p className="text-muted-foreground font-normal text-sm">
                                    {step.name}
                                  </p>
                                </div>
                                <p className="absolute left-0 bottom-[-10px] bg-white py-1 px-3">
                                  {dist.value} {dist.unit}
                                </p>
                                <p className="absolute right-0 bottom-[-10px] bg-white py-1 px-3">
                                  {formatDuration(step.duration)}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between mb-4 border-b border-slate-200 relative">
                <div className="flex-1">
                  {/* <h1 className="text-2xl font-bold text-slate-900 mb-1">
              The Coffee House
            </h1> */}
                  {/* <p className="text-sm text-slate-600">
              Coffee Shop · $$ · 4.5★ (1,234)
            </p> */}
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">
                    Showing 6 trees near you
                  </h2>
                </div>
                <button
                  onClick={() =>
                    setSheetState(
                      sheetState === "expanded" ? "collapsed" : "expanded"
                    )
                  }
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <ChevronUp
                    className={`w-5 h-5 text-slate-600 transition-transform duration-300 ${
                      sheetState === "expanded" ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              <div className="">
                <div className="grid grid-cols-1 gap-3">
                  {closestTrees.map((tree, idx) => {
                    const treeImg = getMainImage(tree.id);
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors hover:border hover:border-slate-500"
                        onClick={() => handleTreeClick(tree.id)}
                      >
                        <div className="w-16 h-16 bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg flex-shrink-0">
                          <div className="flex items-center justify-center w-full h-full px-2">
                            {treeImg?.is_main ? (
                              <img
                                src={treeImg.image_path}
                                alt="tree silhouette"
                                loading="lazy"
                                className="w-auto h-full"
                              />
                            ) : (
                              <img
                                src="/tree2.png"
                                alt="tree silhouette"
                                loading="lazy"
                              />
                            )}
                          </div>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-slate-900 truncate max-w-28">
                            {tree.common_name}
                          </h3>
                          <p className="text-sm text-slate-600">
                            {tree.species}
                          </p>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center">
                          <p className="">{tree.distanceKm.toFixed(2)}</p>
                          <p className="text-muted-foreground text-xs">
                            Km away
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
        {/* <div className="w-full h-4 bg-slate-200 absolute bottom-[80px] left-0 right-0">
        <Button
          size="sm"
          variant="outline"
          className="w-full flex-1 mt-4 bg-green-500 text-white"
          onClick={() => {}}
        >
          View Details{" "}
        </Button>
      </div> */}
      </div>
      <div className="fixed bottom-0 left-0 right-0 w-full h-[10vh] bg-gray-100 z-50 max-w-[100vw]">
        <div className="flex items-center h-full w-full">
          <div className="flex items-center justify-between w-full px-8 py-5 gap-5">
            {optSeleceted === false || sheetState === "collapsed" ? (
              <>
                <div
                  className="text-black bg-transparent flex flex-col items-center justify-center gap-1 relative"
                  onClick={() => navigate("/map")}
                >
                  <div className="absolute  w-[70px] h-[70px] bg-green-400 z-0 rounded-[50%]"></div>
                  <div className="flex flex-col items-center justify-center z-10">
                    <div className="">
                      <MapPin className="h-5 w-5 shrink-0 transition-colors text-muted-foreground group-hover:text-foreground text-gray-400" />
                    </div>
                    <span className="transition-colors truncate text-gray-500">
                      Explore
                    </span>
                  </div>
                </div>

                <div
                  className={`text-black bg-transparent flex flex-col items-center justify-center gap-1`}
                >
                  <Search className="h-5 w-5 shrink-0 transition-colors text-muted-foreground group-hover:text-foreground text-gray-400" />
                  <span className="transition-colors truncate text-gray-500">
                    Search
                  </span>
                </div>
              </>
            ) : (
              ""
            )}

            {optSeleceted && (
              <button
                className="text-black bg-green-500 w-full py-[15px] flex items-center justify-center gap-3 rounded-[40px]"
                onClick={handleFindOnMap}
              >
                {/* <div className="">
                <MapPin className="h-6 w-6 shrink-0 transition-colors text-gray-600" />
              </div> */}
                <span className="transition-colors truncate text-gray-200 text-xl font-semibold">
                  View Selection
                </span>
              </button>
            )}

            <div
              className="text-black bg-transparent flex flex-col items-center justify-center gap-1"
              onClick={
                sheetState === "collapsed"
                  ? () => console.log("Help clicked")
                  : () => console.log("Help needed")
              }
            >
              <MessageCircleQuestion className="h-5 w-5 shrink-0 transition-colors text-muted-foreground group-hover:text-foreground text-gray-400" />
              <span className="transition-colors truncate text-gray-500">
                Help
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BottomSheet;
