import { useState, useRef, useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type BottomSheetSnapPoint = number;

interface BottomSheetProps {
  children: ReactNode;
  snapPoints?: BottomSheetSnapPoint[];
  initialSnap?: BottomSheetSnapPoint;
  className?: string;
  handleHeight?: number;
  bottomNavHeight?: number;
}

export const BottomSheet = ({
  children,
  snapPoints = [0.08, 0.25, 0.5, 0.8],
  initialSnap = 0.5,
  className,
  handleHeight = 48,
  bottomNavHeight = 72,
}: BottomSheetProps) => {
  const [currentSnap, setCurrentSnap] =
    useState<BottomSheetSnapPoint>(initialSnap);
  const [isDragging, setIsDragging] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  const startHeight = useRef(0);

  const minSnapPoint = snapPoints[0];
  const isMinimized = currentSnap === minSnapPoint;

  // Get height accounting for bottom nav
  const getHeight = (snap: BottomSheetSnapPoint) => {
    if (snap === minSnapPoint) {
      return `${handleHeight}px`;
    }
    return `calc(${snap * 100}vh - ${bottomNavHeight}px)`;
  };

  const findClosestSnap = (currentHeight: number): BottomSheetSnapPoint => {
    const viewportHeight = window.innerHeight;
    const currentRatio = currentHeight / viewportHeight;

    // If below a threshold, snap to minimized
    if (currentRatio < (minSnapPoint + snapPoints[1]) / 2) {
      return minSnapPoint;
    }

    return snapPoints.reduce((prev, curr) =>
      Math.abs(curr - currentRatio) < Math.abs(prev - currentRatio)
        ? curr
        : prev
    );
  };

  const handleDragStart = (clientY: number) => {
    setIsDragging(true);
    startY.current = clientY;
    startHeight.current = sheetRef.current?.offsetHeight || 0;
  };

  const handleDragMove = (clientY: number) => {
    if (!isDragging || !sheetRef.current) return;

    const deltaY = startY.current - clientY;
    const newHeight = startHeight.current + deltaY;
    const viewportHeight = window.innerHeight;

    const minHeight = handleHeight;
    const maxHeight = viewportHeight * snapPoints[snapPoints.length - 1];
    const clampedHeight = Math.max(minHeight, Math.min(maxHeight, newHeight));

    sheetRef.current.style.height = `${clampedHeight}px`;
  };

  const handleDragEnd = () => {
    if (!sheetRef.current) return;

    setIsDragging(false);
    const currentHeight = sheetRef.current.offsetHeight;
    const closestSnap = findClosestSnap(currentHeight);

    setCurrentSnap(closestSnap);
    sheetRef.current.style.height = getHeight(closestSnap);
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    handleDragStart(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handleDragMove(e.touches[0].clientY);
  };

  const handleTouchEnd = () => {
    handleDragEnd();
  };

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    handleDragStart(e.clientY);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      handleDragMove(e.clientY);
    };

    const handleMouseUp = () => {
      handleDragEnd();
    };

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div
      ref={sheetRef}
      className={cn(
        "fixed left-0 right-0 z-50",
        "bg-background rounded-t-3xl shadow-elevated border-t border-border",
        "bottom-sheet",
        className
      )}
      style={{
        bottom: `${bottomNavHeight}px`,
        height: getHeight(currentSnap),
        transition: isDragging
          ? "none"
          : "height 0.35s cubic-bezier(0.32, 0.72, 0, 1)",
        willChange: isDragging ? "height" : "auto",
      }}
    >
      {/* Handle */}
      <div
        className="py-5 cursor-grab active:cursor-grabbing touch-none flex items-center justify-center border-b-[2px] select-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <div className="bottom-sheet-handle w-10 h-2 rounded-[30px] bg-gray-500 transition-transform duration-200 hover:scale-110" />
      </div>

      {/* Content - hidden when minimized */}
      <div
        className={cn(
          "h-[calc(100%-24px)] overflow-y-auto px-4 pt-2 pb-4 transition-opacity duration-300",
          isMinimized ? "opacity-0 pointer-events-none" : "opacity-100"
        )}
        style={{
          WebkitOverflowScrolling: "touch",
          transform: "translateZ(0)",
        }}
      >
        {children}
      </div>
    </div>
  );
};
