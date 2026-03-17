import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
// import { useToast } from "@/contexts/ToastContext";
import {
  ArrowLeft,
  Volume2,
  Pause,
  Play,
  MapPin,
  Leaf,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import type { TreeImage } from "@/types/types";

// import { supabase } from "@/utils/api";

import { useTreeDetails } from "@/components/hook/useTreeDetails";
import { Card, CardContent } from "@/components/ui/card";

const TreeDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // const { showToast } = useToast();
  const audioRef = useRef<HTMLAudioElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  // const [audioExists, setAudioExists] = useState(false);
  const [selectedImage, setSelectedImage] = useState<TreeImage | null>(null);

  const { tree, images, mainImage, audio, loading, error } = useTreeDetails(id);

  //   useEffect(() => {
  //     const fetchData = async () => {
  //         try {
  //             setLoading(true);
  //             setError(null);

  //             const [treeResponse, imagesResponse] = await Promise.all([
  //                 supabase
  //         .from("trees")
  //         .select("*")
  //         .eq("id", id)
  //         .single(), supabase
  //         .from("trees")
  //         .select("*")
  //         .eq("id", id)
  //         .single()
  //             ])
  //         } catch (error) {

  //         }
  //       const { data: treeData } = await supabase
  //         .from("trees")
  //         .select("*")
  //         .eq("id", id)
  //         .single();

  //       // Fetch images
  //       const { data: imageData } = await supabase
  //         .from("tree_images")
  //         .select("*")
  //         .eq("tree_id", id);
  //       // Check if audio exists
  //       const { data: audioData } = await supabase
  //         .from("tree_audio")
  //         .select("audio_path")
  //         .eq("tree_id", id)
  //         .single();

  //       setAudioExists(!!audioData?.audio_path);

  //       setTree(treeData);
  //       setImages(imageData || []);

  //       console.log()
  //     };

  //     fetchData();
  //   }, [id]);

  useEffect(() => {
    if (images.length > 0) {
      setSelectedImage(mainImage || images[0]);
    }
  }, [images, mainImage]);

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

  const handleFindOnMap = () => {
    if (!tree) return;

    navigate(`/map?treeId=${id}&navigate=true`);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!tree) return <div className="not-found">Tree not found</div>;

  return (
    <div className="min-h-screen pt-10 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="container mx-auto px-4 py-8">
        <div className="md:max-w-lg lg:max-w-screen-lg mx-auto">
          <div className="grid grid-cols-6 items-center mb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="flex justify-start items-start mr-2 col-start-1 col-end-1 font-bold text-2xl text-start [&_svg]:size-6 px-0 mx-0 hover:bg-transparent"
            >
              <ArrowLeft className="w-10 h-10" />
            </Button>
            <div className="col-start-2 col-end-6 text-center">
              <h1 className="text-sxl font-semibold text-green-800">
                Tree Details
              </h1>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-col mb-2">
              <h3 className="text-2xl font-bold text-primary">
                {tree.common_name}
              </h3>
              <p className="font-semibold text-muted-foreground">
                Species: {tree.species}
              </p>
            </div>

            <div className="flex items-center justify-center w-full bg-gray-100 m-0 p-0">
              {selectedImage?.is_main ? (
                <img
                  src={selectedImage.image_path}
                  alt={tree.common_name}
                  className="max-h-80 w-auto"
                  loading="lazy"
                />
              ) : (
                <img
                  src="/tree.png"
                  alt="tree silhouette"
                  className="max-h-80 w-auto"
                  loading="lazy"
                />
              )}
            </div>

            <div className="flex flex-col mt-5">
              <p className="font-light text-muted-foreground">Family</p>
              <p className="font-medium text-lg">{tree.family}</p>
              <div className=""></div>
            </div>

            {audio?.audio_path !== "" ? (
              <Card className="bg-gray-50 rounded-2xl p-4 mt-5">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4 mb-4">
                    <Volume2 className="h-6 w-6 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-900">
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
                          value={duration ? (currentTime / duration) * 100 : 0}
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
                </CardContent>
              </Card>
            ) : (
              ""
            )}

            <Card className="mt-5">
              <CardContent className="p-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  About This Tree
                </h2>
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed text-lg">
                    {tree.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-5">
              <CardContent className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 mb-8 border border-green-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Tree Facts
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-green-50 rounded-xl p-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <Leaf className="h-5 w-5 text-green-600" />
                      <h3 className="font-semibold text-gray-900">
                        Scientific Name
                      </h3>
                    </div>
                    <p className="text-gray-700 italic">{tree.species}</p>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <Leaf className="h-5 w-5 text-blue-600" />
                      <h3 className="font-semibold text-gray-900">Family</h3>
                    </div>
                    <p className="text-gray-700">{tree.family}</p>
                  </div>

                  <div className="bg-purple-50 rounded-xl p-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <MapPin className="h-5 w-5 text-purple-600" />
                      <h3 className="font-semibold text-gray-900">Location</h3>
                    </div>
                    <p className="text-gray-700">
                      Latitude: {tree.lat}
                      <br />
                      Longitude: {tree.lng}
                    </p>
                  </div>

                  <div className="bg-orange-50 rounded-xl p-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <Clock className="h-5 w-5 text-orange-600" />
                      <h3 className="font-semibold text-gray-900">Audio</h3>
                    </div>
                    {audio?.audio_url !== "" ? (
                      <>
                        <p className="font-normal text-sm text-muted-foreground">
                          Has Audio
                        </p>
                        <p className="font-semibold text-gray-900">
                          {duration ? (
                            <>
                              Duration <span> </span>
                              <span className="text-gray-700">
                                {formatTime(duration)}
                              </span>
                            </>
                          ) : (
                            "Loading..."
                          )}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-normal text-sm text-muted-foreground">
                          No Audio
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-4 mt-5">
              <Button
                onClick={handleFindOnMap}
                className="flex-1 flex items-center justify-center bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl"
              >
                <MapPin className="h-5 w-5 mr-2" />
                Locate On Map
              </Button>

              <Button
                onClick={() => navigate("/")}
                variant="outline"
                className="flex-1 py-3 rounded-xl border-green-300 text-green-700 hover:bg-green-50"
              >
                End Forest Tour
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TreeDetails;
