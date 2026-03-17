// import React from "react";
import { Outlet, useLocation } from "react-router-dom";

import BottomNavbar from "./BottomNavbar";
import Navmenu from "./Navmenu";
import Footer from "./Footer";

const PageLayout = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen max-w-[100vw] bg-background">
      <Navmenu />

      <div className="relative">
        <div
          className={`block ${
            location.pathname === "/" || location.pathname === "/map"
              ? "hidden"
              : ""
          } md:hidden relative`}
        >
          <BottomNavbar />
        </div>

        <main>
          <div className="mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
      {location.pathname === "/" ? <Footer /> : <></>}
    </div>
  );
};

export default PageLayout;
