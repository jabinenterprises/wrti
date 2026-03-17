import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TreePine, Search, List, Grid, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { Avatar, AvatarImage } from "@radix-ui/react-avatar";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

// import { cn } from "@/utils/cn";

// import { supabase } from "@/utils/api";

// import type { Tree } from "@/types/types";

// import treeImage from "/tree.svg";

import { useTreesWithImages } from "@/components/hook/useTreesWithImages";

// const trees = [
//   {
//     id: 1,
//     name: "Lavender Starflower",
//     species: "Grewia Similis",
//     family: "Malvaceae",
//     description:
//       "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Rerum ipsam, obcaecati quam atque perferendis dolore commodi labore debitis! Consectetur, nostrum?",
//     lat: 25.266,
//     log: 69.243,
//     imgUrl:
//       "https://cdn.pixabay.com/photo/2020/11/26/14/29/sunset-5779190_640.jpg",
//   },
//   {
//     id: 2,
//     name: "Lavender Starflower",
//     species: "Grewia Similis",
//     family: "Acanthaceae",
//     description:
//       "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Rerum ipsam, obcaecati quam atque perferendis dolore commodi labore debitis! Consectetur, nostrum?",
//     lat: 25.266,
//     log: 69.243,
//     imgUrl: "",
//   },
//   {
//     id: 3,
//     name: "Lavender Starflower",
//     species: "Grewia Similis",
//     family: "Malvaceae",
//     description:
//       "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Rerum ipsam, obcaecati quam atque perferendis dolore commodi labore debitis! Consectetur, nostrum?",
//     lat: 25.266,
//     log: 69.243,
//     imgUrl:
//       "https://images.pexels.com/photos/599708/pexels-photo-599708.jpeg?cs=srgb&dl=light-dawn-landscape-599708.jpg&fm=jpg",
//   },
// ];

const Trees: React.FC = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  // const [speciesFilter, setSpeciesFilter] = useState("all");
  const [familyFilter, setFamilyFilter] = useState("all");
  // const [treeData, setTreeData] = useState<Tree[]>([]);
  // const [selectedTree, setSelectedTree] = useState<(typeof treeData)[0] | null>(
  //   null
  // );
  // const [isLoading, setIsLoading] = useState(false);

  const {
    trees,
    getMainImage,
    allImages,
    // getTreeImages,
    loading,
    error,
    refetch,
  } = useTreesWithImages();

  // const [imageDimensions, setImageDimensions] = useState({
  //   width: 0,
  //   height: 0,
  // });
  const [imgWidth, setImgWidth] = useState(0);
  const [imgHeight, setImgHeight] = useState(0);

  //   useEffect(() => {
  //     const fetchTrees = async () => {
  //       setIsLoading(true);
  //       try {
  //         const { data, error } = await supabase
  //           .from("trees")
  //           .select("*")
  //           .order("id", { ascending: false });
  //         if (error) throw error;
  //         setTreeData(data || []);
  //         console.log("treeData: ", treeData);
  //       } catch (error) {
  //         console.error("Error fetching trees:", error);
  //       } finally {
  //         setIsLoading(false);
  //       }
  //     };

  //     fetchTrees();
  //   }, []);

  if (loading)
    return (
      <div className="relative w-full h-screen">
        <div className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
          <div className="flex items-center justify-center w-full h-full">
            <div className="loading-text">Loading...</div>
          </div>
        </div>
      </div>
    );

  if (error)
    return (
      <div>
        Error: {error}
        <button onClick={refetch}>Retry</button>
      </div>
    );

  //    const handleImageLoad = (
  //     e: React.SyntheticEvent<HTMLImageElement, Event>
  //   ) => {
  //     const { naturalWidth, naturalHeight } = e.currentTarget;
  //     setImageDimensions({
  //       width: naturalWidth,
  //       height: naturalHeight,
  //     });

  //   };

  console.log("Trees: ", trees);
  console.log("All images: ", allImages);

  const filteredTrees = trees.filter((tree) => {
    const matchesSearch =
      tree.common_name.toLowerCase().includes(searchTerm?.toLowerCase()) ||
      tree.family?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tree.species?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFamily =
      familyFilter === "all" || tree.family === familyFilter;

    return matchesSearch && matchesFamily;
  });

  const handleImageLoad = (e: any) => {
    const naturalWidth = e.target.width;
    const naturalHeight = e.target.height;
    console.log("e :", e);
    console.log("naturalWidth: ", naturalWidth);
    console.log("naturalHeight: ", naturalHeight);
    setImgWidth(naturalWidth);
    setImgHeight(naturalHeight);
    // setImageDimensions({
    //   width: naturalWidth,
    //   height: naturalHeight,
    // });

    console.log(
      `Image dimensions: \n width: ${imgWidth} \n height: ${imgHeight}`
    );
  };

  return (
    <>
      <div className="min-h-screen pt-20 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="container mx-auto px-4 py-8">
          <div className="md:max-w-lg lg:max-w-screen-lg mx-auto">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                Trees <TreePine />
              </h1>
              <p className="text-muted-foreground">
                Find all the trees in our catalog here
              </p>
            </div>

            {/* Filters and search */}
            <Card className="sticky top-20 z-10 p-6 my-3 shadow-lg">
              <CardContent className="flex flex-col sm:flex-row gap-4 p-0">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground focus:outline-none focus:ring-0" />
                  <Input
                    placeholder="Search trees..."
                    className="pl-10 focus:outline-none focus:ring-0"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Select onValueChange={setFamilyFilter}>
                    <SelectTrigger className="w-full sm:w-40 focus:outline-none focus:ring-0">
                      <SelectValue placeholder="Filter by family" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="Acanthaceae">Acanthaceae</SelectItem>
                      <SelectItem value="Apocynaceae">Apocynaceae</SelectItem>
                      <SelectItem value="Cactaceae">Cactaceae</SelectItem>
                      <SelectItem value="Malvaceae">Malvaceae</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex gap-2">
                    <Button
                      variant={viewMode === "grid" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setViewMode("grid");
                        console.log("view mode: ", viewMode);
                      }}
                      className=""
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === "table" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setViewMode("table");
                        console.log("view mode: ", viewMode);
                      }}
                      className=""
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {viewMode === "table" ? (
              <Card className="my-3">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-transparent">
                          Image
                        </TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Family</TableHead>
                        <TableHead>Species</TableHead>
                        <TableHead>Description</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTrees.map((tree) => {
                        const mainImage = getMainImage(tree.id);
                        // const allItemImages = getTreeImages(tree.id);
                        //   console.log("Main images: ", mainImage);
                        //   console.log("Get tree images: ", allItemImages);

                        return (
                          <TableRow
                            key={tree.id}
                            onClick={() => {
                              navigate(`/trees/${tree.id}`);
                            }}
                          >
                            <TableCell className="w-24 h-24 min-w-24 min-h-24">
                              {mainImage?.is_main ? (
                                <img
                                  className="w-auto h-auto"
                                  src={mainImage.image_path}
                                  alt={tree.common_name}
                                  onLoad={handleImageLoad}
                                  loading="lazy"
                                />
                              ) : (
                                <div className="flex items-center justify-centerw-full h-full px-2">
                                  <img
                                    src="/tree.png"
                                    alt="tree silhouette"
                                    loading="lazy"
                                  />
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="truncate max-w-24 lg:max-w-full">
                              {tree.common_name}
                            </TableCell>
                            <TableCell className="truncate max-w-24 lg:max-w-full">
                              {tree.family}
                            </TableCell>
                            <TableCell className="truncate max-w-24 lg:max-w-full">
                              {tree.species}
                            </TableCell>
                            <TableCell className="truncate max-w-32 lg:max-w-full">
                              {tree.description}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTrees.map((tree) => {
                  const mainImage = getMainImage(tree.id);
                  // const allItemImages = getTreeImages(tree.id);

                  return (
                    <Card
                      key={tree.id}
                      className="cursor-pointer hover:shadow-md transition-shadow h-auto"
                    >
                      <CardContent className="p-4">
                        <div className=" bg-muted rounded-lg mb-4 flex items-center justify-center max-h-[400px] h-[300px] w-full relative">
                          {/* <span className="text-muted-foreground">Tree Image</span> */}
                          {mainImage?.is_main ? (
                            <img
                              src={mainImage.image_path}
                              alt={tree.common_name}
                              className="max-w-full max-h-full h-auto w-auto"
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
                          <div className="flex justify-between items-start">
                            <h3 className="font-semibold">
                              {tree.common_name}
                            </h3>
                            <Badge variant="default">{tree.family}</Badge>
                          </div>
                          <p className="text-2xl font-bold text-primary">
                            {tree.species}
                          </p>
                          <div className="text-sm text-muted-foreground">
                            <p>{tree.family}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 mt-4 bg-green-500 text-white"
                              onClick={() => navigate(`/trees/${tree.id}`)}
                            >
                              View Details{" "}
                              <ChevronRight className="w-5 h-5 font-bold" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Trees;
