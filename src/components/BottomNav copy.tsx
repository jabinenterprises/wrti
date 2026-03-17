import { Map, Heart, BookOpen, Ticket, Home } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
// import { useTreeDetails } from "./hook/useTreeDetails";
import { useTreesWithImages } from "./hook/useTreesWithImages";

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive?: boolean;
  badge?: number;
  onClick: () => void;
}

const NavItem = ({ icon, label, isActive, badge, onClick }: NavItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl transition-all relative",
      isActive
        ? "text-primary bg-primary/10"
        : "text-muted-foreground hover:text-foreground hover:bg-muted"
    )}
  >
    <div className="relative">
      {icon}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1 -right-2 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </div>
    <span className="text-xs font-medium">{label}</span>
  </button>
);

interface BottomNavProps {
  hidden?: boolean;
}

export const BottomNav = ({ hidden = false }: BottomNavProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { favorites, visitedTrees } = useTreesWithImages();

  const navItems = [
    {
      icon: <Home className="w-5 h-5" />,
      label: "Home",
      path: "/",
      badge: undefined,
    },
    {
      icon: <Map className="w-5 h-5" />,
      label: "Explore",
      path: "/map",
      badge: undefined,
    },
    {
      icon: <Heart className="w-5 h-5" />,
      label: "Favorites",
      path: "/map",
      badge: favorites.length,
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      label: "Visited",
      path: "/map",
      badge: visitedTrees.length,
    },
    {
      icon: <Ticket className="w-5 h-5" />,
      label: "Ticket",
      path: "/success",
      badge: undefined,
    },
  ];

  return (
    // <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-lg border-t border-border safe-area-bottom">
    //   <div className="container mx-auto px-2">
    //     <div className="flex items-center justify-around py-2">
    //       {navItems.map((item) => (
    //         <NavItem
    //           key={item.label}
    //           icon={item.icon}
    //           label={item.label}
    //           isActive={
    //             location.pathname === item.path && item.label === "Explore"
    //           }
    //           badge={item.badge}
    //           onClick={() => navigate(item.path)}
    //         />
    //       ))}
    //     </div>
    //   </div>
    // </nav>

    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-lg border-t border-border safe-area-bottom transition-transform duration-300",
        hidden && "translate-y-full"
      )}
    >
      <div className="container mx-auto px-2">
        <div className="flex items-center justify-around py-2">
          {navItems.map((item) => (
            <NavItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              isActive={
                location.pathname === item.path && item.label === "Explore"
              }
              badge={item.badge}
              onClick={() => navigate(item.path)}
            />
          ))}
        </div>
      </div>
    </nav>
  );
};
