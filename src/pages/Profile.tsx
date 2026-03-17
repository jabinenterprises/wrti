// import React from "react";
import { NavLink } from "react-router-dom";
import {
  UserRound,
  Camera,
  ChevronRight,
  User,
  Hand,
  Globe,
  BellDot,
  Siren,
  CalendarFold,
  Sun,
  Info,
  LogOut,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const basicInfo = [
  {
    title: "Personal Info",
    href: "/personal-info",
    icon: User,
    line: true,
  },
  //   {
  //     title: "Personal Info",
  //     href: "info",
  //     icon: ChevronRight,
  //     line: true,
  //   },
  {
    title: "Policies",
    href: "/privacy-policy",
    icon: Siren,
    line: true,
  },
  {
    title: "Privacy",
    href: "/privacy",
    icon: Hand,
    line: false,
  },
];

const additional = [
  {
    title: "Language",
    href: "/language",
    icon: Globe,
    line: true,
  },
  {
    title: "Manage Notification",
    href: "/notification-settings",
    icon: BellDot,
    line: true,
  },
  {
    title: "Calendar",
    href: "/calendar",
    icon: CalendarFold,
    line: false,
  },
];

const more = [
  {
    title: "Switch Theme",
    href: "/theme",
    icon: Sun,
    line: true,
  },
  {
    title: "Help",
    href: "/help",
    icon: Info,
    line: false,
  },
];

const action = [
  {
    title: "Logout",
    href: "/logout",
    icon: LogOut,
    line: false,
  },
];

const Profile = () => {
  return (
    <div className="min-h-screen pt-20 lg:pt-32 pb-28 lg:pb-0 bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
      <div className="flex flex-col justify-center items-center max-w-4xl mx-auto px-4 py-8">
        <div className="flex relative items-center justify-center w-16 h-16 rounded-full bg-gray-300">
          {/* <img src="" alt="" className="profile-pic" /> */}
          <UserRound className="w-3/4 h-auto" />
          <button className="flex items-center justify-center absolute -right-3 -bottom-3 w-8 h-8 rounded-full bg-white z-10">
            <Camera className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-2 text-center text-base font-bold text-green-700">
          <span>John Doe</span>
        </div>

        {/* <hr className="w-11/12 h-0.5 mt-10 bg-gray-400" /> */}
        <div className="pg-links w-full px-4">
          <Card className="mb-8 mt-10 p-0 bg-white/80 backdrop-blur-sm border-green-200">
            <CardContent className="p-0 gap-y-5">
              {basicInfo.map((det) => {
                const Icon = det.icon;

                return (
                  <NavLink
                    key={det.href}
                    to={det.href}
                    title={det.title}
                    className="relative w-full flex flex-col items-center focus:bg-gray-300"
                  >
                    <div className="flex items-center justify-between w-full gap-5 py-2 px-4">
                      <div className="flex items-center gap-3 w-1/2">
                        <Icon className="w-5 h-5 shrink-0 transition-colors" />

                        <h4 className="">{det.title}</h4>
                      </div>

                      <span>
                        <ChevronRight />
                      </span>
                    </div>

                    {det.line === true ? (
                      <hr className="relative mt-1 w-11/12 h-0.5 px-5 bg-gray-200" />
                    ) : (
                      ""
                    )}
                  </NavLink>
                );
              })}
            </CardContent>
          </Card>

          <Card className="mb-8 mt-5 p-0 bg-white/80 backdrop-blur-sm border-green-200">
            <CardContent className="p-0 gap-y-5">
              {additional.map((lnk) => {
                const Icon = lnk.icon;

                return (
                  <NavLink
                    key={lnk.href}
                    to={lnk.href}
                    title={lnk.title}
                    className="relative w-full flex flex-col items-center focus:bg-gray-300"
                  >
                    <div className="flex items-center justify-between w-full gap-5 py-2 px-4">
                      <div className="flex items-center gap-3 w-4/5 text-start">
                        <Icon className="w-5 h-5 shrink-0 transition-colors" />

                        <h4 className="block w-full">{lnk.title}</h4>
                      </div>

                      <span>
                        <ChevronRight />
                      </span>
                    </div>

                    {lnk.line === true ? (
                      <hr className="relative mt-1 w-11/12 h-0.5 px-5 bg-gray-200" />
                    ) : (
                      ""
                    )}
                  </NavLink>
                );
              })}
            </CardContent>
          </Card>

          <Card className="mb-8 mt-5 p-0 bg-white/80 backdrop-blur-sm border-green-200">
            <CardContent className="p-0 gap-y-5">
              {more.map((mrLnk) => {
                const Icon = mrLnk.icon;

                return (
                  <NavLink
                    key={mrLnk.href}
                    to={mrLnk.href}
                    title={mrLnk.title}
                    className="relative w-full flex flex-col items-center focus:bg-gray-300"
                  >
                    <div className="flex items-center justify-between w-full gap-5 py-2 px-4">
                      <div className="flex items-center gap-3 w-1/2">
                        <Icon className="w-5 h-5 shrink-0 transition-colors" />

                        <h4 className="">{mrLnk.title}</h4>
                      </div>

                      <span>
                        <ChevronRight />
                      </span>
                    </div>

                    {mrLnk.line === true ? (
                      <hr className="relative mt-1 w-11/12 h-0.5 px-5 bg-gray-200" />
                    ) : (
                      ""
                    )}
                  </NavLink>
                );
              })}
            </CardContent>
          </Card>

          <Card className="mb-8 mt-5 p-0 bg-white/80 backdrop-blur-sm border-green-200">
            <CardContent className="p-0 gap-y-5">
              {action.map((act) => {
                const Icon = act.icon;

                return (
                  <NavLink
                    key={act.href}
                    to={act.href}
                    title={act.title}
                    className="relative w-full flex flex-col items-center focus:bg-gray-300"
                  >
                    <div className="flex items-center justify-between w-full gap-5 py-2 px-4">
                      <div className="flex items-center gap-3 w-1/2">
                        <Icon className="w-5 h-5 shrink-0 transition-colors" />

                        <h4 className="">{act.title}</h4>
                      </div>
                    </div>

                    {act.line === true ? (
                      <hr className="relative mt-1 w-11/12 h-0.5 px-5 bg-gray-200" />
                    ) : (
                      ""
                    )}
                  </NavLink>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
