import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Layers, LayoutGrid, MapPin, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
  hash?: string;
  isSpecial?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: "/",
    label: "Home",
    icon: Home,
  },
  {
    to: "/services",
    label: "Interiors",
    icon: Layers,
  },
  {
    to: "/gallery",
    label: "Gallery",
    icon: LayoutGrid,
  },
  {
    to: "/contact",
    label: "Studios",
    icon: MapPin,
  },
  {
    to: "/contact",
    hash: "consultation",
    label: "Estimate",
    icon: Sparkles,
    isSpecial: true,
  },
];

export function BottomMobileNav() {
  const routerState = useRouterState();
  const currentPath = routerState?.location?.pathname ?? "/";
  const currentHash = routerState?.location?.hash ?? "";

  return (
    <nav
      aria-label="Mobile Navigation Dock"
      className="fixed bottom-0 inset-x-0 z-50 lg:hidden bg-surface-elevated/95 backdrop-blur-md border-t border-border shadow-[0_-4px_20px_rgba(37,35,31,0.08)] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-colors"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.isSpecial
              ? currentPath === "/contact" && currentHash === "consultation"
              : item.to === "/"
                ? currentPath === "/"
                : currentPath.startsWith(item.to) && currentHash !== "consultation";

          if (item.isSpecial) {
            return (
              <Link
                key={item.label}
                to={item.to}
                hash={item.hash}
                className="group flex flex-col items-center justify-center -mt-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
              >
                <div
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full shadow-md transition-transform duration-200 group-active:scale-95",
                    isActive
                      ? "bg-accent text-accent-foreground ring-2 ring-accent/35 ring-offset-2 ring-offset-surface-elevated"
                      : "bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="size-5 stroke-[2.2]" />
                </div>
                <span
                  className={cn(
                    "mt-0.5 text-[10px] font-sans font-bold tracking-tight transition-colors",
                    isActive ? "text-accent" : "text-text-secondary"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.label}
              to={item.to}
              className={cn(
                "group relative flex flex-1 flex-col items-center justify-center py-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md",
                isActive ? "text-accent" : "text-text-secondary hover:text-foreground"
              )}
            >
              <div className="relative">
                <Icon
                  className={cn(
                    "size-5.5 transition-transform duration-150 group-active:scale-90",
                    isActive ? "stroke-[2.4]" : "stroke-[1.8]"
                  )}
                />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 size-1 rounded-full bg-accent" />
                )}
              </div>
              <span
                className={cn(
                  "mt-1 text-[10px] font-sans transition-colors tracking-tight",
                  isActive ? "font-bold text-accent" : "font-medium text-text-secondary"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
