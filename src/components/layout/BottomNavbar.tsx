// import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Home, Ticket, CircleUserRound, Map } from "lucide-react";

const navigationItem = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Tickets",
    href: "/tickets",
    icon: Ticket,
  },
  {
    label: "Map",
    href: "/map",
    icon: Map,
  },
  {
    label: "Account",
    href: "/profile",
    icon: CircleUserRound,
  },
];

const BottomNavbar = () => {
  const location = useLocation();

  return (
    <div className="fixed bottom-0 left-0 right-0 w-full pt-3 z-10 bg-white mbl-nav">
      <nav className="flex items-center justify-between py-1 px-5">
        {navigationItem.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;

          return (
            <NavLink
              key={item.href}
              to={item.href}
              title={item.label}
              // className={`flex items-center justify-between py-10 px-5 ${
              //   isActive
              //     ? "bg-primary text-primary-foreground shadow-sm"
              //     : "text-muted-foreground hover:bg-muted hover:text-foreground"
              // }`}
            >
              <div className="flex flex-col items-center justify-center gap-1">
                <Icon
                  className={`h-5 w-5 shrink-0 transition-colors ${
                    isActive
                      ? " text-green-600"
                      : "text-muted-foreground group-hover:text-foreground text-gray-400"
                  }`}
                />

                <span
                  className={`transition-colors truncate ${
                    isActive ? "text-green-600 font-semibold" : "text-gray-400"
                  }`}
                >
                  {item.label}
                </span>
              </div>
            </NavLink>
          );
        })}
      </nav>

      {/* <button className="flex flex-col items-center justify-center">
          <span></span>
        </button> */}
    </div>
  );
};

export default BottomNavbar;
