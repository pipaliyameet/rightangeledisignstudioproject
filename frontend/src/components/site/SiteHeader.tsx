import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  X,
  Menu,
  MapPin,
  Heart,
  LogIn,
  LogOut,
  User,
  ArrowRight,
  MessageSquare,
  Phone,
  ChevronDown,
  Check,
  LayoutDashboard,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { UserAvatar } from "@/components/app/UserAvatar";
import { cn } from "@/lib/utils";
import { STUDIO_DETAILS } from "@/lib/public.functions";
import { useSession } from "@/hooks/useSession";
import { useFavorites } from "@/hooks/useFavorites";
import { favoriteService } from "@/services/favorite.service";
import { useSiteContact } from "@/hooks/useSiteContact";
import { logoutUser } from "@/lib/session.functions";
import { api } from "@/services/api";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const STUDIO_LOCATIONS = [
  {
    name: "Jetpur (HQ)",
    pincode: "360370",
    address: "1st Floor, Shree Nathji Complex, Junagadh Road, Jetpur - 360370",
    tag: "Main Studio",
    mapsUrl:
      "https://www.google.com/maps/place/Right+Angle+Design+Studio/@21.7478479,70.6124044,17z/data=!4m14!1m7!3m6!1s0x3957f3217145c5a9:0x5511871d3726d602!2sRight+Angle+Design+Studio!8m2!3d21.7478479!4d70.6149793!16s%2Fg%2F11svbd8k13!3m5!1s0x3957f3217145c5a9:0x5511871d3726d602!8m2!3d21.7478479!4d70.6149793!16s%2Fg%2F11svbd8k13?entry=ttu&g_ep=EgoyMDI2MTExMC4wIKXMDSoASAFQAw%3D%3D",
  },
  {
    name: "Rajkot",
    pincode: "360004",
    address: "919, RK Empire, Near Mavdi Bridge, 150 Ft. Ring Road, Rajkot - 360004",
    tag: "Design Studio",
    mapsUrl:
      "https://www.google.com/maps/place/RK+Empire/@22.2627491,70.7839947,17z/data=!3m1!4b1!4m6!3m5!1s0x3959ca5dbe7afda3:0x6d8e1af5be0f4126!8m2!3d22.2627491!4d70.7865696!16s%2Fg%2F11gd7l319v?entry=ttu&g_ep=EgoyMDI2MTExMC4wIKXMDSoASAFQAw%3D%3D",
  },
  {
    name: "Ahmedabad",
    pincode: "380054",
    address: "Upcoming Studio Office (Opening Soon · On-Site Consultations Available)",
    tag: "Coming Soon",
  },
];

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(STUDIO_LOCATIONS[0]);
  const locationRef = useRef<HTMLDivElement>(null);

  const routerState = useRouterState();
  const currentPath = routerState?.location?.pathname ?? "/";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { count: favoritesCount } = useFavorites();
  const { phone: sitePhone, telHref, whatsappNumber } = useSiteContact();

  const isAuthenticated = Boolean(session?.email || session?.userId);
  const isClient = Boolean(isAuthenticated && !session?.isStaff);
  const isStaff = Boolean(isAuthenticated && session?.isStaff);
  const authTarget = isClient ? "/profile" : isStaff ? "/studio/media" : "/auth";
  const authLabel = isClient
    ? `Client Profile (${session?.fullName || session?.email})`
    : isStaff
      ? `Studio Management (${session?.email})`
      : "Sign In / Client Portal";

  const userInitials = session?.fullName
    ? session.fullName
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : (session?.email?.[0] || "U").toUpperCase();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setOpen(false);
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // ignore network error cleanly
    }
    api.clearToken();
    favoriteService.clearLocalFavorites();
    queryClient.setQueryData(["session"], null);
    queryClient.removeQueries({ queryKey: ["favorites"] });
    setShowLogoutConfirm(false);
    setOpen(false);
    toast.success("Logged out successfully");
    navigate({ to: "/auth" });
  };

  // Close menus on route change
  useEffect(() => {
    setOpen(false);
    setLocationOpen(false);
  }, [currentPath]);

  // Click outside listener for location dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
        setLocationOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-surface/95 backdrop-blur-md border-b border-border shadow-xs transition-colors">
      {/* =======================================================================
          DESKTOP HEADER (Logo + Tabs + Search + Location + Icons)
          ======================================================================= */}
      <div className="mx-auto hidden lg:flex h-[72px] w-full max-w-[1720px] items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 shrink-0">
        {/* Left: Brand Logo & Primary Tabs */}
        <div className="flex items-center gap-6 xl:gap-8 shrink-0">
          <Link
            to="/"
            aria-label="Right Angle Design Studio — Home"
            onClick={() => setOpen(false)}
            className="group flex items-center transition-opacity hover:opacity-90 shrink-0"
          >
            <BrandLogo variant="horizontal" theme="auto" size="sm" />
          </Link>

          {/* Primary Category Links next to Logo (EXACT City Blueprint font, Made Deep Dark & Thick) */}
          <nav className="flex items-center gap-7 text-lg xl:text-xl font-display font-bold tracking-wide">
            <Link
              to="/gallery"
              className={cn(
                "relative py-1 transition-colors whitespace-nowrap",
                currentPath.startsWith("/gallery")
                  ? "text-accent font-extrabold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-accent"
                  : "text-foreground hover:text-accent font-bold"
              )}
              style={{
                WebkitTextStroke: "0.45px currentColor",
              }}
            >
              Gallery
            </Link>

            <Link
              to="/services"
              className={cn(
                "relative py-1 transition-colors whitespace-nowrap",
                currentPath.startsWith("/services")
                  ? "text-accent font-extrabold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-accent"
                  : "text-foreground hover:text-accent font-bold"
              )}
              style={{
                WebkitTextStroke: "0.45px currentColor",
              }}
            >
              Interiors
            </Link>

            <Link
              to="/contact"
              className={cn(
                "relative py-1 transition-colors whitespace-nowrap",
                currentPath.startsWith("/contact")
                  ? "text-accent font-extrabold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-accent"
                  : "text-foreground hover:text-accent font-bold"
              )}
              style={{
                WebkitTextStroke: "0.45px currentColor",
              }}
            >
              Find a Studio
            </Link>
          </nav>
        </div>

        {/* Center / Right: Location + Icons */}
        <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 flex-1 justify-end">
          {/* Location Selector (Pin + City & Pincode) */}
          <div ref={locationRef} className="relative">
            <button
              type="button"
              onClick={() => setLocationOpen((v) => !v)}
              className="flex items-center gap-2 p-1.5 rounded-md hover:bg-surface-secondary transition-colors text-left cursor-pointer group"
              aria-label="Select Studio Location"
            >
              <MapPin className="size-4.5 text-foreground shrink-0 stroke-[2.3] group-hover:text-accent transition-colors" />
              <div className="flex flex-col leading-tight font-sans">
                <div className="flex items-center gap-1 text-xs font-bold text-foreground">
                  <span>{selectedCity.name}</span>
                  <ChevronDown className="size-3.5 text-text-secondary stroke-[2.5]" />
                </div>
                <span className="text-[10px] text-text-muted font-mono font-bold">{selectedCity.pincode}</span>
              </div>
            </button>

            {/* City Dropdown Menu */}
            {locationOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 rounded-lg border border-border bg-surface-elevated p-2 shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                <p className="px-2.5 py-1 text-[10px] font-mono tracking-widest text-text-muted uppercase border-b border-divider font-bold">
                  Select Studio Location
                </p>
                <div className="mt-1 space-y-1">
                  {STUDIO_LOCATIONS.map((loc) => {
                    const isSelected = selectedCity.name === loc.name;
                    return (
                      <button
                        key={loc.name}
                        type="button"
                        onClick={() => {
                          setSelectedCity(loc);
                          setLocationOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-start justify-between p-2 text-xs rounded-md text-left transition-colors cursor-pointer font-sans",
                          isSelected
                            ? "bg-accent/12 text-accent font-bold"
                            : "text-foreground font-semibold hover:bg-surface-secondary"
                        )}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-foreground">{loc.name}</p>
                            <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-surface-secondary text-text-secondary font-medium">
                              {loc.tag}
                            </span>
                          </div>
                          <p className="text-[10px] text-text-muted font-medium leading-tight">{loc.address}</p>
                          <div className="flex items-center justify-between pt-0.5">
                            <p className="text-[10px] text-accent font-mono font-bold">📞 {sitePhone}</p>
                            {loc.mapsUrl && (
                              <a
                                href={loc.mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-[10px] text-text-secondary hover:text-accent font-semibold underline underline-offset-2 flex items-center gap-0.5 ml-2"
                              >
                                Map ↗
                              </a>
                            )}
                          </div>
                        </div>
                        {isSelected && <Check className="size-3.5 text-accent stroke-[2.5] shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Action Icons (Wishlist, User Profile) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Wishlist / Inspirations */}
            <Link
              to="/profile"
              aria-label="Saved Inspirations"
              title={`Saved Inspirations (${favoritesCount})`}
              className="relative size-9 rounded-full flex items-center justify-center text-foreground hover:text-accent hover:bg-surface-secondary transition-colors cursor-pointer"
            >
              <Heart
                className={cn(
                  "size-5 stroke-[2.2]",
                  favoritesCount > 0 ? "fill-destructive text-destructive" : ""
                )}
              />
              {favoritesCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-accent text-[10px] font-mono font-bold text-accent-foreground flex items-center justify-center shadow-xs">
                  {favoritesCount}
                </span>
              )}
            </Link>

            {/* Login / Authenticated Profile Menu */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={authLabel}
                    title={authLabel}
                    className="h-9 pl-1 pr-2.5 rounded-full inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-foreground hover:bg-surface-secondary hover:text-accent transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <UserAvatar
                      avatarUrl={session?.avatarUrl || (session as any)?.picture}
                      name={session?.fullName || session?.email || "User"}
                      initials={userInitials}
                      className="size-7 border border-border bg-surface-secondary text-foreground text-[11px] font-semibold"
                    />
                    <span className="max-w-[96px] truncate">
                      {session?.fullName?.split(/\s+/)[0] || "Profile"}
                    </span>
                    <ChevronDown className="size-3.5 text-text-muted shrink-0" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-surface-elevated border border-border shadow-xl z-50">
                  <DropdownMenuLabel className="font-normal py-2">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {session?.fullName || "Signed In"}
                    </p>
                    {session?.email && (
                      <p className="text-[11px] text-text-muted truncate">{session.email}</p>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      to="/profile"
                      className="gap-2 cursor-pointer text-xs font-medium text-foreground hover:bg-surface-secondary focus:bg-surface-secondary focus:text-foreground"
                    >
                      <User className="size-3.5 text-accent" />
                      <span>My Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  {isStaff && (
                    <DropdownMenuItem asChild>
                      <Link
                        to="/studio/website"
                        className="gap-2 cursor-pointer text-xs font-medium text-foreground hover:bg-surface-secondary focus:bg-surface-secondary focus:text-foreground"
                      >
                        <LayoutDashboard className="size-3.5 text-accent" />
                        <span>Studio Admin Panel</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="gap-2 cursor-pointer text-xs font-medium text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive"
                  >
                    <LogOut className="size-3.5" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                to={authTarget}
                aria-label={authLabel}
                title={authLabel}
                className="h-9 px-4 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] leading-none bg-accent text-accent-foreground hover:bg-accent-hover active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LogIn className="size-3.5 shrink-0" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* =======================================================================
          MOBILE HEADER ROW (Menu + Logo | Theme + Heart + User)
          ======================================================================= */}
      <div className="flex lg:hidden h-[54px] w-full items-center justify-between gap-1.5 px-2.5 sm:px-4">
        {/* Left: Menu Button + Brand Logo */}
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            className="flex size-10 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-surface-secondary hover:text-accent transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>

          <Link
            to="/"
            aria-label="Right Angle Design Studio — Home"
            onClick={() => {
              setOpen(false);
            }}
            className="flex items-center justify-start min-w-0 shrink"
          >
            <BrandLogo
              variant="horizontal"
              theme="auto"
              size="xs"
              className="max-[374px]:gap-1.5 [&_span]:max-[374px]:text-[10px] [&_span]:max-[374px]:tracking-[0.06em]"
            />
          </Link>
        </div>

        {/* Right: Wishlist (Heart), Profile / Login */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Link
            to="/profile"
            aria-label="Saved Inspirations"
            className="relative flex size-9 items-center justify-center rounded-full text-foreground hover:text-accent hover:bg-surface-secondary transition-colors"
          >
            <Heart
              className={cn(
                "size-4.5 stroke-[2.2]",
                favoritesCount > 0 ? "fill-destructive text-destructive" : ""
              )}
            />
            {favoritesCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full bg-accent text-[9px] font-mono font-bold text-accent-foreground flex items-center justify-center">
                {favoritesCount}
              </span>
            )}
          </Link>
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={authLabel}
                  className="size-9 rounded-full inline-flex items-center justify-center hover:bg-surface-secondary transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <UserAvatar
                    avatarUrl={session?.avatarUrl || (session as any)?.picture}
                    name={session?.fullName || session?.email || "User"}
                    initials={userInitials}
                    className="size-7 border border-border bg-surface-secondary text-foreground text-[10px] font-semibold"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 bg-surface-elevated border border-border shadow-xl z-50">
                <DropdownMenuLabel className="font-normal py-2">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {session?.fullName || "Signed In"}
                  </p>
                  {session?.email && (
                    <p className="text-[11px] text-text-muted truncate">{session.email}</p>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link
                    to="/profile"
                    className="gap-2 cursor-pointer text-xs font-medium text-foreground hover:bg-surface-secondary focus:bg-surface-secondary focus:text-foreground"
                  >
                    <User className="size-3.5 text-accent" />
                    <span>My Profile</span>
                  </Link>
                </DropdownMenuItem>
                {isStaff && (
                  <DropdownMenuItem asChild>
                    <Link
                      to="/studio/website"
                      className="gap-2 cursor-pointer text-xs font-medium text-foreground hover:bg-surface-secondary focus:bg-surface-secondary focus:text-foreground"
                    >
                      <LayoutDashboard className="size-3.5 text-accent" />
                      <span>Studio Admin Panel</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="gap-2 cursor-pointer text-xs font-medium text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                  <LogOut className="size-3.5" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              to={authTarget}
              aria-label={authLabel}
              className="h-8 px-2.5 sm:px-3 rounded-full inline-flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] leading-none bg-accent text-accent-foreground hover:bg-accent-hover active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LogIn className="size-3 shrink-0" />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>

      {/* =======================================================================
          MOBILE & TABLET DRAWER
          ======================================================================= */}
      {open && (
        <div className="fixed inset-x-0 top-[54px] bottom-0 z-50 overflow-y-auto px-6 py-6 flex flex-col justify-between lg:hidden bg-background animate-in fade-in duration-200 border-t border-border">
          <div className="space-y-6">
            {/* Mobile Location Selector */}
            <div className="border border-border rounded-lg p-3 bg-card/40">
              <p className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase mb-2">
                Selected Studio Location
              </p>
              <div className="grid grid-cols-1 gap-2">
                {STUDIO_LOCATIONS.map((loc) => {
                  const isSelected = selectedCity.name === loc.name;
                  return (
                    <button
                      key={loc.name}
                      type="button"
                      onClick={() => setSelectedCity(loc)}
                      className={cn(
                        "p-2.5 text-xs rounded border text-left flex flex-col justify-between gap-1",
                        isSelected
                          ? "border-accent bg-accent/12 text-accent font-semibold"
                          : "border-border text-foreground hover:bg-surface-secondary"
                      )}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-semibold">{loc.name}</span>
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-surface-secondary text-text-secondary font-medium">
                          {loc.tag}
                        </span>
                      </div>
                      <p className="text-[10px] text-text-muted font-normal leading-tight">{loc.address}</p>
                      <div className="flex items-center justify-between pt-0.5">
                        <span className="text-[10px] text-accent font-mono font-medium">📞 {sitePhone}</span>
                        {loc.mapsUrl && (
                          <a
                            href={loc.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-[10px] text-text-secondary hover:text-accent font-semibold underline underline-offset-2 flex items-center gap-0.5 ml-2"
                          >
                            Map ↗
                          </a>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex flex-col space-y-1 border-t border-border pt-4">
              {[
                { to: "/", label: "Home Page" },
                { to: "/gallery", label: "Design Ideas & Gallery" },
                { to: "/services", label: "Interiors & Offerings" },
                { to: "/contact", label: "Find a Studio & Contact" },
              ].map((item, idx) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-divider py-3 text-2xl font-display font-bold text-foreground hover:text-accent transition-colors"
                  style={{
                    WebkitTextStroke: "0.45px currentColor",
                  }}
                >
                  <span>{item.label}</span>
                  <span className="text-xs font-mono text-text-muted font-bold">0{idx + 1}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Action CTAs in Mobile Drawer */}
          <div className="space-y-3 pt-6 border-t border-border mt-6 shrink-0">
            <Link
              to="/contact"
              hash="consultation"
              onClick={() => setOpen(false)}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-3.5 text-xs tracking-[0.2em] uppercase font-semibold hover:bg-accent hover:text-accent-foreground transition-colors rounded"
            >
              Get Free Quote & Consultation <ArrowRight className="size-3.5" />
            </Link>

            {isAuthenticated ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to={authTarget}
                  onClick={() => setOpen(false)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-border bg-surface-secondary text-foreground px-3 py-3 text-xs tracking-[0.12em] uppercase font-semibold hover:border-accent hover:text-accent transition-colors rounded"
                >
                  <User className="size-4 text-accent shrink-0" />
                  <span>Profile</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-destructive/30 bg-destructive/10 text-destructive px-3 py-3 text-xs tracking-[0.12em] uppercase font-semibold hover:bg-destructive/15 transition-colors rounded cursor-pointer"
                >
                  <LogOut className="size-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to={authTarget}
                onClick={() => setOpen(false)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-accent text-accent-foreground px-4 py-3 text-xs tracking-[0.14em] uppercase font-semibold leading-none hover:bg-accent-hover transition-all rounded-full shadow-xs"
              >
                <LogIn className="size-4 shrink-0" />
                <span>Login</span>
              </Link>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hello Right Angle Design Studio, I would like to get a quote for my interiors.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex items-center justify-center gap-1.5 border border-border bg-card/60 p-2.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground hover:border-accent transition-colors rounded text-center"
              >
                <MessageSquare className="size-3.5 text-accent shrink-0" /> <span>WhatsApp</span>
              </a>
              <a
                href={telHref}
                className="min-h-[44px] flex items-center justify-center gap-1.5 border border-border bg-card/60 p-2.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground hover:border-accent transition-colors rounded text-center"
              >
                <Phone className="size-3.5 text-accent shrink-0" /> <span>Call Studio</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Sign Out Confirmation Modal */}
      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-lg">Confirm Sign Out</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground text-xs">
              Are you sure you want to sign out? You will be redirected to the login page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs cursor-pointer">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmLogout}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs cursor-pointer"
            >
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
