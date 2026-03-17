import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { User, Home, Trees, Info, FileBox } from "lucide-react";
import LocationButton from "../LocationButton";

import { useLocation as useLocationContext } from "@/contexts/LocationContext";
import { cn } from "@/utils/cn";

const navItems = [
  {
    title: "Home",
    href: "/",
    icon: Home,
  },
  {
    title: "About",
    href: "/about-us",
    icon: FileBox,
  },
  {
    title: "Trees",
    href: "/trees",
    icon: Trees,
  },
  {
    title: "Support",
    href: "/support",
    icon: Info,
  },
];

const Navmenu: React.FC = () => {
  const [navbarOpen, setNavbarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const { userLocation, getCurrentLocation, locationError } =
    useLocationContext();

  useEffect(() => {
    const handleClickOutside = (event: any) => {
      const navbar = document.getElementById("navbarCollapse");
      const toggler = document.getElementById("navbarToggler");

      if (
        navbarOpen &&
        navbar &&
        !navbar.contains(event.target) &&
        toggler &&
        !toggler.contains(event.target)
      ) {
        setNavbarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [navbarOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 0;

      setScrolled(isScrolled);
    };

    window.addEventListener("scroll", handleScroll);

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const toggleNav = () => {
    if (navbarOpen === false) {
      setNavbarOpen(true);
    } else {
      setNavbarOpen(false);
    }
  };

  return (
    <header
      className={`flex ${
        location.pathname === "/"
          ? "fixed bg-transparent"
          : `${location.pathname === "/map" ? "fixed" : "sticky"} bg-white`
      } max-w-[100vw] top-0 left-0 right-0 z-30 w-full items-center dark:bg-dark shadow-lg ${
        location.pathname === "/" && scrolled ? "scrolled bg-white" : ""
      }`}
    >
      <div className="container mx-auto">
        <div className="relative -mx-4 flex items-center justify-between">
          <div className="w-60 max-w-full px-4">
            <div className="block lg:w-full w-32 lg:py-5 py-3 transition-all">
              {location.pathname === "/" ? (
                <>
                  {scrolled ? (
                    <img src="./wrti-logo.png" alt="wrti logo" />
                  ) : (
                    <img src="./white_seal_logo.png" alt="wrti logo" />
                  )}
                </>
              ) : (
                <>
                  <img src="./wrti-logo.png" alt="wrti logo" />
                </>
              )}
            </div>
          </div>

          {/* <div className="flex w-full items-center justify-between px-4"></div> */}
          <div className="">
            <nav
              className={`hidden lg:flex ${
                location.pathname === "/"
                  ? `${scrolled ? "text-black" : "text-white"}`
                  : ``
              } text-lg font-semibold`}
            >
              <ul className="block lg:flex items-center justify-center">
                {navItems.map((navItem) => {
                  const isActive = location.pathname === navItem.href;
                  return (
                    <li key={navItem.title}>
                      <Link
                        key={navItem.title}
                        to={navItem.href}
                        className={`flex py-2 text-lg font-semibold ${
                          isActive ? "text-green-500" : ""
                        } hover:text-green-700 lg:ml-12 lg:inline-flex`}
                      >
                        {navItem.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="flex items-center justify-center gap-5">
            <div className={location.pathname !== "/map" ? "hidden" : "flex"}>
              <LocationButton
                userLocation={userLocation}
                onRefresh={getCurrentLocation}
                error={locationError}
              />
            </div>
            <Link
              to={"/login"}
              className={`hidden md:flex px-7 py-3 text-base font-medium  hover:text-primary border rounded-[10px] ${
                location.pathname === "/"
                  ? ` ${scrolled ? "text-black" : "text-white"}`
                  : "text-black"
              } dark:text-white`}
            >
              <User /> Login
            </Link>
            <button
              className={`sm:flex flex-col items-end justify-center lg:hidden w-auto h-auto mt-5 z-50 -translate-y-1/2 rounded-full px-0 ring-primary bg-transparent ${
                navbarOpen ? "navbarTogglerActive" : ""
              }`}
              id="navbarToggler"
              onClick={() => {
                toggleNav();
              }}
            >
              <span
                className={`relative my-[3px] block h-[3px] w-[20px] bg-body-color transition-all ${
                  navbarOpen
                    ? "rotate-45 translate-y-1 dark:bg-white bg-white"
                    : `${
                        location.pathname === "/"
                          ? `
                      ${
                        scrolled
                          ? "dark:bg-black bg-black"
                          : "dark:bg-white bg-white"
                      }`
                          : `dark:bg-black bg-black`
                      }`
                }`}
              ></span>
              <span
                className={`relative my-[3px] block h-[3px] w-[15px] bg-body-color dark:bg-black bg-black ${
                  location.pathname === "/"
                    ? `
                      ${
                        scrolled
                          ? "dark:bg-black bg-black"
                          : "dark:bg-white bg-white"
                      }`
                    : `dark:bg-black bg-black`
                } transition-all ${navbarOpen ? "opacity-0" : ""}`}
              ></span>
              <span
                className={`relative my-[3px] block h-[3px] w-[20px] bg-body-color transition-all ${
                  navbarOpen
                    ? "-rotate-45 -translate-y-2 dark:bg-white bg-white"
                    : `${
                        location.pathname === "/"
                          ? `
                      ${
                        scrolled
                          ? "dark:bg-black bg-black"
                          : "dark:bg-white bg-white"
                      }`
                          : `dark:bg-black bg-black`
                      }`
                }`}
              ></span>
            </button>
          </div>

          <div
            className={`fixed lg:hidden inset-0 z-40 transition-opacity duration-300 ${
              navbarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
          >
            <nav
              className={`fixed right-0 top-20 h-full w-3/4 max-w-md rounded-s-xl bg-[#008000] border-none outline-none transform transition-transform duration-300 ease-in-out z-50 px-0 ${
                navbarOpen ? "translate-x-0" : "translate-x-full"
              }`}
              id="navbarCollapse"
            >
              <ul className="block lg:flex mt-5">
                {navItems.map((navItem) => {
                  const isActive = location.pathname === navItem.href;
                  const Icon = navItem.icon;

                  return (
                    <li key={navItem.href} onClick={() => setNavbarOpen(false)}>
                      <NavLink
                        key={navItem.href}
                        to={navItem.href}
                        title={navItem.title}
                        className={cn(
                          "flex items-center gap-2 py-2 my-2 px-5 text-base font-medium text-body-color",
                          isActive
                            ? "text-green-900  w-3/4 bg-white rounded-r-full"
                            : "text-white",
                        )}
                      >
                        <div className="flex items-center gap-2 text-base font-medium">
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0 transition-colors",
                              isActive ? "" : "",
                            )}
                          />
                          <span className="transition-colors truncate">
                            {navItem.title}
                          </span>
                        </div>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
              <div className="absolute bottom-32 left-0 flex items-center justify-center w-full h-auto">
                <div className="md:hidden w-3/6 h-10 flex items-center justify-center text-center bg-white rounded-full">
                  <Link to={"/"} className="font-bold">
                    Login
                  </Link>
                </div>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navmenu;
