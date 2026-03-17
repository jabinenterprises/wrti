// import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  MapPin,
  Clock,
  Users,
  // Leaf,
  TreePine,
  AudioLines,
  Map,
} from "lucide-react";
import {
  Autoplay,
  EffectFade,
  Pagination,
  Navigation,
  // Controller,
} from "swiper/modules";

import "swiper/css";
// import "swiper/css/effect-fade";
// import "swiper/effect-utils";
import "../swiper/swiper.css";
import "swiper/swiper-bundle.css";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Button from "@/components/Button";

const heroContent = [
  {
    id: 1,
    mainText: "Lorem ipsum dolor sit amet.",
    subText:
      "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Saepe exercitationem quasi, quas eum odit libero? Fugit veritatis harum doloribus distinctio.",
    bgImg:
      "https://th.bing.com/th/id/R.e1a7262ed053f1fa6d72bf085f313c6e?rik=sERoJDL%2bnfOI3w&pid=ImgRaw&r=0",
    // bgImg: "https://header-hero-carousel.vercel.app/assets/img1-BgPr3vqW.png",
    colorDeep: "#304e70",
    colorLite: "#d3dce0",
    shadow: "",
    mobileShadow: "",
  },
  {
    id: 2,
    mainText: "Lorem ipsum, dolor sit amet consectetur adipisicing.",
    subText:
      "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Fugit voluptatibus nesciunt obcaecati blanditiis maiores aliquid omnis rerum reprehenderit voluptate officiis numquam, dolore quas quis quae.",
    bgImg:
      "https://www.dbackdrop.com/cdn/shop/products/SH-9801475775065_1445x.jpg?v=1648026386",
    // bgImg: "https://header-hero-carousel.vercel.app/assets/img2-CZ0HdKJb.png",
    colorDeep: "#3b5a45",
    colorLite: "#dde0c1",
    shadow: "",
    mobileShadow: "",
  },
  {
    id: 3,
    mainText: "Lorem ipsum, dolor sit amet.",
    subText:
      "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Fugit voluptatibus nesciunt obcaecati blanditiis maiores aliquid omnis rerum reprehenderit voluptate.",
    bgImg:
      "https://tse1.mm.bing.net/th/id/OIP.WDPIMY5fykVRrp85zvEJqgHaEo?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3",
    // bgImg: "https://header-hero-carousel.vercel.app/assets/img3-BKk6l5Rh.png",
    colorDeep: "#dbc9ba",
    colorLite: "#e3d2c2",
    shadow: "",
    mobileShadow: "",
  },
];

const Home = () => {
  return (
    <div className="w-full h-full">
      <div className="pb-0 lg:pb-0 bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
        <div>
          <Swiper
            spaceBetween={30}
            speed={3000}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            effect={"fade"}
            loop={true}
            navigation={true}
            pagination={{
              clickable: true,
            }}
            fadeEffect={{ crossFade: true }}
            modules={[Autoplay, EffectFade, Navigation, Pagination]}
            className="mySwiper"
          >
            {/* {heroContent.map(
          ({
            id,
            colorDeep,
            colorLite,
            mainText,
            subText,
            shadow,
            mobileShadow,
            bgImg,
          }) => (
            <SwiperSlide
              key={id}
              style={{ backgroundColor: `${colorLite}` }}
              className="w-full min-h-screen flex flex-col md:gap-10 md:pt-8"
            >
              <Hero
                id={id}
                colorDeep={colorDeep}
                mainText={mainText}
                subText={subText}
                shadow={shadow}
                mobileShadow={mobileShadow}
                colorLite={colorLite}
                bgImg={bgImg}
              />
            </SwiperSlide>
          )
        )} */}

            {heroContent.map((content) => (
              <SwiperSlide
                key={content.id}
                style={{
                  backgroundImage: `url(${content.bgImg})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  height: "100%",
                }}
              >
                <div className="hero-overlay"></div>
                <div className="max-w-4xl mx-auto px-6 md:px-4 py-0 relative z-10">
                  <div className="h-screen flex items-center justify-center overflow-hidden">
                    <div className="text-center mb-8">
                      <h2 className="text-4xl leading-tight text-white mb-4 hero-header">
                        {content.mainText}
                      </h2>
                      <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
                        {content.subText}
                      </p>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="container py-12">
          <div className="flex flex-col lg:flex-row items-center gap-y-4 lg:gap-y-0 lg:gap-x-4">
            <div className="w-full lg:w-1/2 order-2 lg:order-1">
              <div className="">
                <h2 className="text-3xl font-bold mb-3">
                  Lorem ipsum dolor sit amet.
                </h2>
                <p className="text-lg font-normal text-black/80 mb-4">
                  Lorem ipsum dolor, sit amet consectetur adipisicing elit.
                  Eaque mollitia inventore ipsa nam laudantium deserunt dolorum
                  libero tenetur fugiat delectus.
                </p>
              </div>
            </div>
            <div className="w-full lg:w-1/2 order-1 lg:order-2">
              <div className="relative h-[400px] lg:h-[500px] mt-8 lg:mt-0">
                <div className="absolute top-0 right-0 w-[80%] h-[65%] lg:w-[75%] lg:h-[60%] rounded-xl overflow-hidden frst-img">
                  <img
                    src="/trees.jpeg"
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute bottom-0 left-0 w-[65%] h-[45%] lg:w-[60%] lg:h-[50%] rounded-xl overflow-hidden z-[2] secndry">
                  <img
                    src="/trees1.jpeg"
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute top-2/4 right-[5%] lg:right-[10%] -translate-y-2/4 z-[3] badge">
                  <div className="bg-green-700 text-white p-6 rounded-[50%] w-[80px] h-[80px] lg:w-[100px] lg:h-[100px] flex flex-col items-center justify-center text-center badge-content">
                    <span className="text-xl lg:text-2xl font-bold m-0">
                      WRTI
                    </span>
                    <span className="text-[0.6rem] lg:text-xs mt-1">
                      Welcomes you!
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Park Info Cards */}
        <div className="container grid md:grid-cols-3 gap-6 mb-8">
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

        {/* ticket selection section */}
        <div className="relative py-[60px] lg:py-[120px] px-0 ticket">
          <img
            src="/trees2.png"
            alt=""
            className="absolute inset-0 block w-full h-full object-cover z-[1]"
          />
          <div className="container relative z-[3]">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {/* Regular Entry */}
              <Card className="bg-black/45 text-white backdrop-blur-sm border-gray-800 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-green-400">
                    Regular Entry
                  </CardTitle>
                  <CardDescription className="text-gray-100/50">
                    Explore the park at your own pace with our interactive tree
                    map and audio guides.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold text-white">
                      KES 100
                    </span>
                    <Badge variant="secondary">Per Person</Badge>
                  </div>
                  <ul className="text-sm text-white mb-4 space-y-1 list-disc list-inside">
                    <li>Gains you access to all tree locations</li>
                    <li>Audio guides for all trees</li>
                    <li>Interactive map with geolocation</li>
                    <li>Historical information</li>
                  </ul>
                  <Button
                    onClick={() => {}}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Purchase Entry Ticket
                  </Button>
                </CardContent>
              </Card>

              {/* Special Events */}
              <Card className="bg-black/45 text-white backdrop-blur-sm border-gray-800 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-green-400 flex items-center">
                    {/* <Calendar className="mr-2" /> */}
                    Special Offers
                  </CardTitle>
                  <CardDescription className="text-gray-100/50">
                    Offers may include joining our guided tours and special
                    events for an enhanced experience.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4 text-gray-50/50">
                    No special offers at the moment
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
          </div>
        </div>

        <div className="container">
          <div className="">
            <div className="relative flex flex-col items-center justify-center">
              <div className="text-center my-8 lg:my-12">
                <p className="text-lg font-normal">ON YOUR WAY</p>
                <h2 className="text-3xl font-bold">Journey Highlights</h2>
              </div>
              <div className="relative flex items-center justify-center w-[450px] h-[600px]">
                <img src="/map.png" alt="" className="w-auto h-full block" />

                <div className="absolute top-[10%] left-[32%] flex items-center gap-1 p-1 text-white bg-green-700/80 rounded-lg pointer1">
                  <MapPin className="w-[15px] h-[15px]" />
                  <p className="text-xs">Picnic Site</p>
                </div>
                <div className="absolute top-[20%] right-[20%] flex items-center gap-1 p-2 text-white bg-green-700/80 rounded-lg pointer2">
                  <MapPin className="w-[15px] h-[15px]" />
                  <p className="text-xs">View Point</p>
                </div>
                <div className="absolute bottom-[20%] right-[18%] flex items-center gap-1 p-2 text-white bg-green-700/80 rounded-lg pointer3">
                  <MapPin className="w-[15px] h-[15px]" />
                  <p className="text-xs">Cliff Edge</p>
                </div>
                <div className="absolute top-[47%] left-[45%] flex items-center gap-1 p-2 text-white bg-green-700/80 rounded-lg pointer4">
                  <MapPin className="w-[15px] h-[15px]" />
                  <p className="text-xs">Water Trough</p>
                </div>
                <div className="absolute top-[60%] left-[50%] flex items-center gap-1 p-2 text-white bg-green-700/80 rounded-lg pointer5">
                  <MapPin className="w-[15px] h-[15px]" />
                  <p className="text-xs">Tank</p>
                </div>
                <div className="absolute top-[42%] right-[12%] flex items-center gap-1 p-2 text-white bg-green-700/80 rounded-lg pointer6">
                  <MapPin className="w-[15px] h-[15px]" />
                  <p className="text-xs">Trail Start</p>
                </div>
                <div className="absolute top-[55%] left-[12%] flex items-center gap-1 p-2 text-white bg-green-700/80 rounded-lg pointer7">
                  <MapPin className="w-[15px] h-[15px]" />
                  <p className="text-xs">Lunch Deck</p>
                </div>

                <div className="absolute top-[20%] left-[40%] flex items-center justify-center w-[20px] h-[20px] gap-1 p-[2px] text-white bg-pink-600 rounded-[5px] icon1">
                  <img src="/hiker.svg" alt="" className="h-full w-auto" />
                </div>
                <div className="absolute top-[13%] right-[35%] flex items-center justify-center w-[20px] h-[20px] gap-1 p-[2px] text-white bg-pink-600 rounded-[5px] icon2">
                  <img src="/hiker.svg" alt="" className="h-full w-auto" />
                </div>
                <div className="absolute top-[37%] right-[30%] flex items-center justify-center w-[20px] h-[20px] gap-1 p-[2px] text-white bg-pink-600 rounded-[5px] icon3">
                  <img src="/hiker.svg" alt="" className="h-full w-auto" />
                </div>
                <div className="absolute bottom-[30%] right-[29%] flex items-center justify-center w-[20px] h-[20px] gap-1 p-[2px] text-white bg-pink-600 rounded-[5px] icon4">
                  <img src="/hiker.svg" alt="" className="h-full w-auto" />
                </div>
                <div className="absolute bottom-[25%] left-[38%] flex items-center justify-center w-[20px] h-[20px] gap-1 p-[2px] text-white bg-pink-600 rounded-[5px] icon5">
                  <img src="/hiker.svg" alt="" className="h-full w-auto" />
                </div>
                <div className="absolute bottom-[10%] right-[36%] flex items-center justify-center w-[20px] h-[20px] gap-1 p-[2px] text-white bg-pink-600 rounded-[5px] icon6">
                  <img src="/hiker.svg" alt="" className="h-full w-auto" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="container py-12 px-5">
          <div className="">
            <div className="w-full text-center mb-5">
              <h2 className="text-xl font-bold">What You'll Discover</h2>
            </div>
            <div className="">
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <TreePine className="h-12 w-12 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-black mb-2">
                    Ancient Trees
                  </h3>
                  <p className="text-sm text-black/80">
                    Learn about trees that have stood for centuries, each with
                    unique stories and historical significance.
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Map className="h-12 w-12 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-black mb-2">
                    Interactive Map
                  </h3>
                  <p className="text-sm text-black/80">
                    Navigate the park with real-time location tracking and
                    discover nearby trees on your mobile device.
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <AudioLines className="h-12 w-12 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-black mb-2">
                    Audio Stories
                  </h3>
                  <p className="text-sm text-black/80">
                    Listen to professionally narrated stories about each tree's
                    history, ecology, and cultural importance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
