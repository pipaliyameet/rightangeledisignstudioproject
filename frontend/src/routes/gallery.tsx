import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Filter,
  SlidersHorizontal,
  Grid3X3,
  LayoutGrid,
  Columns,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  Download,
  Info,
  X,
  Layers,
  ArrowRight,
  Eye,
  FolderOpen,
  Loader2,
} from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import {
  getPublicGalleryPhotos,
  PUBLIC_DRIVE_FOLDER_URL,
  isVideoMedia,
  type GoogleDrivePhoto,
  PHOTO_CATEGORIES,
} from "@/lib/google-drive-photos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { DriveImage } from "@/components/site/DriveImage";
import { DriveVideoPlayer, DriveVideoThumbnail } from "@/components/site/VideoPlayer";
import { FavoriteButton } from "@/components/site/FavoriteButton";
import { mediaService } from "@/services/media.service";
import { buildSeoHead } from "@/lib/seo";

export const Route = createFileRoute("/gallery")({
  loader: async ({ context }) => {
    try {
      return await context.queryClient.ensureQueryData({
        queryKey: [
          "public-gallery",
          { category: "All", categoryId: undefined, tag: "All", search: "", page: 1, limit: 24, sortBy: "default" },
        ],
        queryFn: () =>
          getPublicGalleryPhotos({
            category: "All",
            tag: "All",
            search: "",
            page: 1,
            limit: 24,
            sortBy: "default",
          }),
        staleTime: 1000 * 60 * 2,
      });
    } catch {
      return null;
    }
  },
  component: GalleryPage,
  head: () =>
    buildSeoHead({
      title: "Architectural Photo Vault & Media Gallery | Right Angle Design Studio",
      ogTitle: "Architectural Photo Vault & Media Gallery | Right Angle Design Studio",
      description:
        "Explore high-resolution architectural interior photographs from our archive: living salons, master retreats, fluted stone foyers, and bespoke joinery.",
      path: "/gallery",
    }),
});

type LayoutMode = "masonry" | "grid" | "cinematic";

function readInitialGalleryParams() {
  if (typeof window === "undefined") {
    return { category: "All", tag: "All", search: "", page: 1, limit: 24, sortBy: "default" as const };
  }
  const sp = new URLSearchParams(window.location.search);
  const rawSort = sp.get("sortBy");
  const sortBy: "default" | "newest" | "title" | "project" =
    rawSort === "newest" || rawSort === "title" || rawSort === "project" ? rawSort : "default";
  return {
    category: sp.get("category") || "All",
    tag: sp.get("tag") || "All",
    search: sp.get("search") || "",
    page: Math.max(1, parseInt(sp.get("page") || "1", 10) || 1),
    limit: Math.min(100, Math.max(1, parseInt(sp.get("limit") || "24", 10) || 24)),
    sortBy,
  };
}

function GalleryPage() {
  const initialParams = useMemo(() => readInitialGalleryParams(), []);
  const [category, setCategory] = useState<string>(initialParams.category);
  const [selectedTag, setSelectedTag] = useState<string>(initialParams.tag);
  const [search, setSearch] = useState<string>(initialParams.search);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialParams.search);

  useEffect(() => {
    if (!search.trim()) {
      setDebouncedSearch("");
      return;
    }
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);
  const [page, setPage] = useState<number>(initialParams.page);
  const [limit, setLimit] = useState<number>(initialParams.limit);
  const [sortBy, setSortBy] = useState<"default" | "newest" | "title" | "project">(initialParams.sortBy);
  const [layout, setLayout] = useState<LayoutMode>("masonry");
  const [lightboxPhoto, setLightboxPhoto] = useState<GoogleDrivePhoto | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Sync filters to URL so browser refresh preserves selected category/page/search
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams();
    if (category && category !== "All") sp.set("category", category);
    if (selectedTag && selectedTag !== "All") sp.set("tag", selectedTag);
    if (search.trim()) sp.set("search", search.trim());
    if (page > 1) sp.set("page", String(page));
    if (limit !== 24) sp.set("limit", String(limit));
    if (sortBy !== "default") sp.set("sortBy", sortBy);
    const qs = sp.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [category, selectedTag, search, page, limit, sortBy]);

  // Managed categories fetching
  const { data: categoriesData } = useQuery({
    queryKey: ["media", "categories"],
    queryFn: () => mediaService.listCategories(),
    staleTime: 1000 * 60 * 10,
  });

  const selectedCategoryObj = useMemo(() => {
    if (!categoriesData?.categories || category.toLowerCase() === "all") return undefined;
    const lower = category.trim().toLowerCase();
    return categoriesData.categories.find(
      (c) => c.name.trim().toLowerCase() === lower || c.id === category || c.slug === lower,
    );
  }, [categoriesData, category]);

  const galleryCategoryTabs = useMemo(() => {
    if (categoriesData?.categories) {
      return [
        { key: "All", label: "All" },
        ...categoriesData.categories.map((c) => ({
          key: c.name,
          label: c.label || c.name,
        })),
      ];
    }
    return PHOTO_CATEGORIES.map((c) => ({ key: c, label: c }));
  }, [categoriesData]);

  // Server data fetching
  const {
    data: serverGallery,
    isLoading: isGalleryLoading,
    isFetching: isGalleryFetching,
    isError: isGalleryError,
    error: galleryError,
    refetch: refetchGallery,
  } = useQuery({
    queryKey: [
      "public-gallery",
      { category, categoryId: selectedCategoryObj?.id, tag: selectedTag, search: debouncedSearch, page, limit, sortBy },
    ],
    queryFn: () =>
      getPublicGalleryPhotos({
        category,
        categoryId: selectedCategoryObj?.id,
        tag: selectedTag,
        search: debouncedSearch,
        page,
        limit,
        sortBy,
      }),
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });

  // Never mask loading or API error with empty/local fallback
  const paginated = useMemo(() => {
    if (serverGallery && Array.isArray(serverGallery.items)) {
      return serverGallery;
    }
    return {
      items: [] as GoogleDrivePhoto[],
      total: 0,
      page,
      limit,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
      allCategories: PHOTO_CATEGORIES,
      allTags: [],
      totalDriveAssets: 0,
    };
  }, [serverGallery, page, limit]);

  // Track loaded photos for the current page so we show only a clean loading symbol until all are ready
  const [settledIds, setSettledIds] = useState<Set<string>>(() => new Set());
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const imageItemsCount = useMemo(
    () => paginated.items.filter((p) => !isVideoMedia(p)).length,
    [paginated.items],
  );

  useEffect(() => {
    setSettledIds(new Set());
    setLoadTimedOut(false);
    const timer = setTimeout(() => setLoadTimedOut(true), 6000);
    return () => clearTimeout(timer);
  }, [paginated.items]);

  const handlePhotoStatus = useCallback((id: string, status: "loading" | "loaded" | "error") => {
    if (status === "loaded" || status === "error") {
      setSettledIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    }
  }, []);

  const isPhotosLoading =
    isGalleryFetching || (!loadTimedOut && imageItemsCount > 0 && settledIds.size < imageItemsCount);

  // Lightbox keyboard navigation & body scroll lock
  useEffect(() => {
    if (!lightboxPhoto) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        const list = paginated.items;
        const idx = list.findIndex((p: any) => p.id === lightboxPhoto.id || p._id === (lightboxPhoto as any)._id);
        if (idx !== -1 && idx < list.length - 1) {
          setLightboxPhoto(list[idx + 1] as any);
        }
      } else if (e.key === "ArrowLeft") {
        const list = paginated.items;
        const idx = list.findIndex((p: any) => p.id === lightboxPhoto.id || p._id === (lightboxPhoto as any)._id);
        if (idx > 0) {
          setLightboxPhoto(list[idx - 1] as any);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxPhoto, paginated.items]);

  const [mobileInfoOpen, setMobileInfoOpen] = useState(false);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const openLightbox = useCallback((photo: GoogleDrivePhoto) => {
    if (typeof document !== "undefined") {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
    }
    setMobileInfoOpen(false);
    setLightboxPhoto(photo);
  }, []);

  const closeLightbox = useCallback(() => {
    setMobileInfoOpen(false);
    setLightboxPhoto(null);
    const el = lastFocusedRef.current;
    if (el && typeof el.focus === "function") {
      setTimeout(() => el.focus(), 0);
    }
  }, []);

  // Preload adjacent gallery images for flicker-free swipe / prev-next
  useEffect(() => {
    if (!lightboxPhoto || typeof window === "undefined") return;
    const list = paginated.items;
    const idx = list.findIndex((p: any) => p.id === lightboxPhoto.id || p.url === lightboxPhoto.url);
    if (idx === -1) return;
    [list[idx - 1], list[idx + 1]].forEach((adj: any) => {
      if (adj && !isVideoMedia(adj) && adj.url) {
        const img = new window.Image();
        img.src = adj.url;
      }
    });
  }, [lightboxPhoto, paginated.items]);

  // Generate pagination range
  const paginationRange = useMemo(() => {
    const totalPages = paginated.totalPages;
    const current = paginated.page;
    const delta = 2;
    const range: (number | string)[] = [];

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= current - delta && i <= current + delta)) {
        range.push(i);
      } else if (range[range.length - 1] !== "...") {
        range.push("...");
      }
    }
    return range;
  }, [paginated.totalPages, paginated.page]);

  return (
    <PublicShell hideBottomNav={Boolean(lightboxPhoto)}>
      <h1 className="sr-only">Architectural Photo Gallery & Vault - Right Angle Design Studio</h1>

      {/* Main Gallery Workspace */}
      <div className="mx-auto max-w-[1720px] px-5 sm:px-8 lg:px-12 xl:px-16 py-6 sm:py-8">
        {/* Category Tab Strip */}
        <div className="no-scrollbar overflow-x-auto border-b border-border pb-4 -mx-5 px-5 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-max">
            {galleryCategoryTabs.map((cat) => {
              const active = category.toLowerCase() === cat.key.toLowerCase();
              return (
                <button
                  key={cat.key}
                  onClick={() => {
                    setCategory(cat.key);
                    setPage(1);
                  }}
                  className={cn(
                    "min-h-[40px] rounded border px-4 py-2 text-xs transition-all cursor-pointer",
                    active
                      ? "border-accent bg-accent/15 text-foreground font-semibold shadow-xs"
                      : "border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-border/80",
                  )}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toolbar: Search, Layout Switcher, Sort & Per-Page Controls */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-border pb-6">
          {/* Search Box */}
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by photo name, category, project, or tag..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 h-10 text-xs bg-card/50"
            />
            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Right Controls: Layout Switcher */}
          <div className="flex items-center gap-3">
            {/* Layout Switcher */}
            <div className="hidden sm:flex items-center rounded border border-border bg-card p-0.5">
              <button
                onClick={() => setLayout("masonry")}
                title="Masonry Layout"
                className={cn(
                  "p-1.5 rounded transition-colors cursor-pointer",
                  layout === "masonry" ? "bg-accent/20 text-accent" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Columns className="size-3.5" />
              </button>
              <button
                onClick={() => setLayout("grid")}
                title="Grid Layout"
                className={cn(
                  "p-1.5 rounded transition-colors cursor-pointer",
                  layout === "grid" ? "bg-accent/20 text-accent" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Grid3X3 className="size-3.5" />
              </button>
              <button
                onClick={() => setLayout("cinematic")}
                title="Cinematic Wide View"
                className={cn(
                  "p-1.5 rounded transition-colors cursor-pointer",
                  layout === "cinematic" ? "bg-accent/20 text-accent" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <LayoutGrid className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Counter summary bar */}
        <div className="py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground border-b border-border/50">
          <div className="flex items-center gap-2">
            {isGalleryLoading || (isGalleryFetching && !serverGallery) ? (
              <span>Loading gallery compositions…</span>
            ) : (
              <>
                <span>
                  Showing{" "}
                  <strong className="text-foreground">
                    {paginated.total > 0 ? (paginated.page - 1) * paginated.limit + 1 : 0} –{" "}
                    {Math.min(paginated.page * paginated.limit, paginated.total)}
                  </strong>{" "}
                  of <strong className="text-foreground">{paginated.total}</strong> matching photos
                </span>
                <span>({paginated.totalDriveAssets} Total Compositions)</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px]">
              Page {paginated.page} of {Math.max(1, paginated.totalPages)}
            </span>
          </div>
        </div>

        {/* PHOTO GALLERY CONTENT (Reserved min-height prevents CLS when skeleton/spinner swaps to gallery) */}
        <div className="relative mt-8 min-h-[640px]">
          {isGalleryError ? (
            <div className="rounded border border-destructive/30 bg-destructive/5 py-20 text-center px-6">
              <p className="font-display text-xl text-foreground font-light">Unable to load gallery photographs.</p>
              <p className="mt-2 text-xs text-muted-foreground max-w-md mx-auto">
                {(galleryError as any)?.message || "A network or server error occurred while fetching gallery compositions."}
              </p>
              <button
                onClick={() => refetchGallery()}
                className="mt-6 rounded border border-foreground/30 px-5 py-2 text-xs uppercase tracking-widest text-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (isGalleryLoading || (isGalleryFetching && !serverGallery)) ? (
            <div
              className="flex min-h-[320px] items-center justify-center"
              aria-live="polite"
              aria-label="Loading gallery photographs"
            >
              <Loader2 className="size-9 animate-spin text-accent" />
            </div>
          ) : (
            <>
          {isPhotosLoading && paginated.items.length > 0 && (
            <div
              className="absolute inset-x-0 top-24 z-10 flex items-center justify-center"
              aria-live="polite"
              aria-label="Loading gallery"
            >
              <Loader2 className="size-9 animate-spin text-accent" />
            </div>
          )}

          {paginated.items.length > 0 ? (
            <div
              className={cn(
                "transition-opacity duration-500 ease-out",
                isPhotosLoading
                  ? "opacity-0 pointer-events-none select-none"
                  : "opacity-100",
              )}
            >
              {/* Masonry / Grid Modes */}
            {layout === "masonry" && (
              <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
                {paginated.items.map((photo, idx) => (
                  <PhotoCardItem
                    key={photo.id}
                    photo={photo}
                    index={idx}
                    onStatusChange={(s) => handlePhotoStatus(photo.id, s)}
                    onOpenLightbox={() => openLightbox(photo)}
                  />
                ))}
              </div>
            )}

            {layout === "grid" && (
              <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {paginated.items.map((photo, idx) => (
                  <PhotoCardItem
                    key={photo.id}
                    photo={photo}
                    index={idx}
                    aspectRatio="aspect-[4/3]"
                    onStatusChange={(s) => handlePhotoStatus(photo.id, s)}
                    onOpenLightbox={() => openLightbox(photo)}
                  />
                ))}
              </div>
            )}

            {layout === "cinematic" && (
              <div className="grid gap-8 md:grid-cols-2">
                {paginated.items.map((photo, idx) => (
                  <PhotoCardItem
                    key={photo.id}
                    photo={photo}
                    index={idx}
                    aspectRatio="aspect-[16/10]"
                    isCinematic
                    onStatusChange={(s) => handlePhotoStatus(photo.id, s)}
                    onOpenLightbox={() => openLightbox(photo)}
                  />
                ))}
              </div>
            )}
            </div>
          ) : (
            <div className="rounded border border-dashed border-border py-20 text-center bg-card/30">
              <p className="font-display text-xl text-foreground font-light">No photographs matched your criteria.</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Try adjusting your search query, selecting a different category, or resetting all filters.
              </p>
              <button
                onClick={() => {
                  setCategory("All");
                  setSelectedTag("All");
                  setSearch("");
                  setSortBy("default");
                  setLimit(24);
                  setPage(1);
                }}
                className="mt-6 rounded border border-foreground/30 px-5 py-2 text-xs uppercase tracking-widest text-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
            </>
          )}
        </div>

        {/* PAGINATION CONTROLS */}
        {paginated.totalPages > 1 && (
          <div className="mt-14 border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-5">
            {/* Previous button */}
            <Button
              variant="outline"
              size="sm"
              disabled={!paginated.hasPrevPage}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 200, behavior: "smooth" });
              }}
              className="w-full sm:w-auto text-xs gap-1.5"
            >
              <ChevronLeft className="size-4" /> Previous Page
            </Button>

            {/* Numeric Page Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              {paginationRange.map((p, i) => {
                if (p === "...") {
                  return (
                    <span key={`ellipsis-${i}`} className="px-2 text-xs text-muted-foreground">
                      …
                    </span>
                  );
                }
                const pageNum = Number(p);
                const isCurrent = pageNum === paginated.page;
                return (
                  <button
                    key={`page-${pageNum}`}
                    onClick={() => {
                      setPage(pageNum);
                      window.scrollTo({ top: 200, behavior: "smooth" });
                    }}
                    className={cn(
                      "h-8 min-w-8 rounded border px-2.5 text-xs font-mono transition-colors",
                      isCurrent
                        ? "border-accent bg-accent text-accent-foreground font-bold shadow-xs"
                        : "border-border bg-card text-foreground hover:border-accent/60",
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            {/* Next button */}
            <Button
              variant="outline"
              size="sm"
              disabled={!paginated.hasNextPage}
              onClick={() => {
                setPage((p) => Math.min(paginated.totalPages, p + 1));
                window.scrollTo({ top: 200, behavior: "smooth" });
              }}
              className="w-full sm:w-auto text-xs gap-1.5"
            >
              Next Page <ChevronRight className="size-4" />
            </Button>
          </div>
        )}

        {/* Consultation Callout Footer */}
        <div className="mt-20 rounded border border-border bg-card/40 p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <p className="eyebrow mb-2">Studio Commissions</p>
            <h3 className="section-h2 text-foreground font-medium">
              Interior architecture tailored to your home.
            </h3>
            <p className="mt-2 font-sans text-sm text-text-secondary max-w-xl">
              From stone selection to custom oak joinery, we manage complete turnkey
              interiors across Gujarat and pan-India.
            </p>
          </div>
          <Link
            to="/contact"
            hash="consultation"
            className="inline-flex items-center gap-2 rounded bg-foreground px-7 py-3.5 text-xs uppercase tracking-widest text-background font-medium hover:bg-accent hover:text-accent-foreground transition-colors shrink-0"
          >
            Book a Consultation <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* FULL-SCREEN HIGH-RES LIGHTBOX MODAL */}
      {lightboxPhoto && (() => {
        const list = paginated.items;
        const currentIdx = list.findIndex((p: any) => p.id === lightboxPhoto.id || p.url === lightboxPhoto.url);
        const displayIdx = Math.max(1, currentIdx + 1);
        const hasPrev = currentIdx > 0;
        const hasNext = currentIdx !== -1 && currentIdx < list.length - 1;

        return (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black p-0 lg:bg-black/95 lg:p-6 lg:backdrop-blur-xl animate-in fade-in duration-200 motion-reduce:animate-none"
          onClick={closeLightbox}
        >
          {/* Desktop Close Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            className="hidden lg:flex absolute top-4 right-4 z-20 size-10 items-center justify-center rounded-full bg-black/70 text-white hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Close Lightbox"
          >
            <X className="size-5" />
          </button>

          {/* Container */}
          <div
            className="relative w-full h-[100dvh] lg:h-auto lg:max-h-[92dvh] lg:max-w-6xl rounded-none lg:rounded-lg border-0 lg:border lg:border-white/15 bg-black lg:bg-card overflow-hidden shadow-2xl flex flex-col lg:flex-row pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] lg:pt-0 lg:pb-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Minimal Mobile & Tablet Top Overlay Bar */}
            <div className="z-30 flex lg:hidden items-center justify-between gap-2 bg-black/85 px-3 py-2 text-white shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-mono tracking-wider shrink-0">
                  {displayIdx} / {list.length}
                </span>
                <span className="truncate text-sm font-medium text-white/90">
                  {lightboxPhoto.title}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <FavoriteButton
                  photo={lightboxPhoto}
                  variant="circle"
                  className="size-10 bg-white/15 text-white hover:bg-white/25 border border-white/25 shadow-none"
                  iconClassName="size-4 text-white"
                />
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="flex size-10 items-center justify-center rounded-full bg-white/15 border border-white/25 text-white hover:bg-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Close photo viewer"
                >
                  <X className="size-4.5" />
                </button>
              </div>
            </div>

            {/* Left/Main: Photo-First Display (takes ~80%+ of mobile viewport) */}
            <div
              onTouchStart={(e) => {
                touchStartX.current = e.targetTouches[0]?.clientX ?? null;
                touchEndX.current = null;
              }}
              onTouchMove={(e) => {
                touchEndX.current = e.targetTouches[0]?.clientX ?? null;
              }}
              onTouchEnd={() => {
                if (touchStartX.current === null || touchEndX.current === null) return;
                const distance = touchStartX.current - touchEndX.current;
                if (distance > 45 && hasNext) {
                  setLightboxPhoto(list[currentIdx + 1] as any);
                } else if (distance < -45 && hasPrev) {
                  setLightboxPhoto(list[currentIdx - 1] as any);
                }
                touchStartX.current = null;
                touchEndX.current = null;
              }}
              className="relative flex-1 min-h-0 w-full lg:min-h-[580px] bg-black flex items-center justify-center p-1.5 sm:p-3 lg:p-4 select-none overflow-hidden"
            >
              {isVideoMedia(lightboxPhoto) ? (
                <DriveVideoPlayer
                  media={lightboxPhoto}
                  className="max-h-full lg:max-h-[80vh] max-w-full rounded sm:rounded-md shadow-2xl"
                />
              ) : (
                <DriveImage
                  priority
                  src={lightboxPhoto.url}
                  driveId={lightboxPhoto.id}
                  fallbackUrls={[lightboxPhoto.thumbnailUrl, lightboxPhoto.driveViewUrl]}
                  alt={lightboxPhoto.title}
                  className="max-h-full lg:max-h-[80vh] max-w-full object-contain rounded sm:rounded-md shadow-2xl"
                  wrapperClassName="flex items-center justify-center w-full h-full"
                />
              )}

              {/* Prev / Next on Image */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (hasPrev) setLightboxPhoto(list[currentIdx - 1] as any);
                }}
                disabled={!hasPrev}
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 flex size-10 sm:size-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm hover:bg-black/85 disabled:opacity-25 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Previous Photo"
              >
                <ChevronLeft className="size-5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (hasNext) setLightboxPhoto(list[currentIdx + 1] as any);
                }}
                disabled={!hasNext}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 flex size-10 sm:size-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm hover:bg-black/85 disabled:opacity-25 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Next Photo"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>

            {/* Mobile & Tablet Compact Bottom Bar + Expandable Info Sheet */}
            <div className="lg:hidden shrink-0 z-30 bg-card text-foreground border-t border-border rounded-t-2xl shadow-[0_-8px_30px_rgba(0,0,0,0.35)]">
              {/* Collapsed Summary Bar (Always Compact) */}
              <div className="flex items-center justify-between gap-2.5 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setMobileInfoOpen((v) => !v)}
                  className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  aria-expanded={mobileInfoOpen}
                  aria-label={mobileInfoOpen ? "Collapse photo details" : "Expand photo details"}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate leading-tight">
                      {lightboxPhoto.projectTitle || lightboxPhoto.title}
                    </p>
                    <p className="text-xs text-text-secondary truncate leading-tight mt-0.5">
                      {lightboxPhoto.location || lightboxPhoto.category}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-secondary px-2.5 py-1.5 text-xs font-medium text-foreground shrink-0">
                    <Info className="size-3.5 text-accent" />
                    <span>{mobileInfoOpen ? "Hide" : "Details"}</span>
                    {mobileInfoOpen ? <ChevronDown className="size-3.5" /> : <ChevronUp className="size-3.5" />}
                  </span>
                </button>

                <Link
                  to="/contact"
                  hash="consultation"
                  className="inline-flex items-center justify-center gap-1 rounded-full bg-primary px-4 min-h-[40px] text-xs text-primary-foreground uppercase tracking-wider font-semibold hover:bg-accent hover:text-accent-foreground transition-colors shrink-0"
                >
                  <span>Enquire</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              {/* Expandable Metadata Bottom Sheet */}
              {mobileInfoOpen && (
                <div className="max-h-[58dvh] overflow-y-auto border-t border-divider px-4 py-4 space-y-3 animate-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs uppercase tracking-wider text-accent font-semibold truncate">
                      {lightboxPhoto.category}
                    </span>
                    <span className="text-xs text-text-muted shrink-0">
                      Photo {displayIdx} / {list.length}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-normal text-foreground leading-snug">
                    {lightboxPhoto.title}
                  </h2>

                  <p className="text-xs text-accent font-medium">
                    {lightboxPhoto.projectTitle} · {lightboxPhoto.location}
                  </p>

                  {lightboxPhoto.caption && (
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {lightboxPhoto.caption}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-4 border-y border-divider py-2 text-xs text-text-secondary">
                    <span className="shrink-0">Space Typology:</span>
                    <span className="text-foreground text-right truncate font-medium">{lightboxPhoto.category}</span>
                  </div>

                  {lightboxPhoto.tags.filter((t) => !t.toLowerCase().includes("drive")).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {lightboxPhoto.tags
                        .filter((t) => !t.toLowerCase().includes("drive"))
                        .map((t) => (
                          <span
                            key={t}
                            className="rounded bg-surface-secondary px-2.5 py-1 text-xs text-text-secondary font-medium"
                          >
                            #{t}
                          </span>
                        ))}
                    </div>
                  )}

                  <Link
                    to="/contact"
                    hash="consultation"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 min-h-[44px] text-xs text-primary-foreground uppercase tracking-widest font-semibold hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    <span>Enquire for Your Space</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Desktop Right Panel: Rich Architectural Details (Preserved) */}
            <div className="hidden lg:flex w-96 p-6 flex-col justify-between gap-5 bg-card border-l border-border overflow-y-auto max-h-[88vh]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-accent font-medium truncate">
                    {lightboxPhoto.category}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                    Photo {displayIdx} / {list.length}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 mt-3">
                  <h2 className="font-display text-2xl font-normal text-foreground leading-snug">
                    {lightboxPhoto.title}
                  </h2>
                  <FavoriteButton
                    photo={lightboxPhoto}
                    variant="circle"
                    className="size-9 shrink-0"
                    iconClassName="size-4"
                  />
                </div>

                <p className="text-xs text-accent font-medium mt-1">
                  {lightboxPhoto.projectTitle} · {lightboxPhoto.location}
                </p>

                <div className="mt-4 border-t border-border/70 pt-4 space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {lightboxPhoto.caption}
                  </p>

                  <div className="space-y-2 pt-2 text-[11px] text-muted-foreground font-mono">
                    <div className="flex items-center justify-between gap-4 border-b border-border/40 pb-1.5">
                      <span className="shrink-0">Space Typology:</span>
                      <span className="text-foreground text-right truncate">{lightboxPhoto.category}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 pt-3">
                    {lightboxPhoto.tags
                      .filter((t) => !t.toLowerCase().includes("drive"))
                      .map((t) => (
                        <span
                          key={t}
                          className="rounded bg-muted px-2 py-0.5 text-[10px] text-muted-foreground font-medium"
                        >
                          #{t}
                        </span>
                      ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Studio Commission & Case Study */}
              <div className="space-y-2 border-t border-border pt-4">
                <Link
                  to="/contact"
                  hash="consultation"
                  className="w-full inline-flex items-center justify-center gap-2 rounded bg-foreground px-4 py-2.5 text-xs text-background uppercase tracking-widest font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  <span>Enquire for Your Space</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </PublicShell>
  );
}

function PhotoCardItem({
  photo,
  index = 0,
  aspectRatio,
  isCinematic = false,
  onStatusChange,
  onOpenLightbox,
}: {
  photo: GoogleDrivePhoto;
  index?: number;
  aspectRatio?: string;
  isCinematic?: boolean;
  onStatusChange?: (status: "loading" | "loaded" | "error") => void;
  onOpenLightbox: () => void;
}) {
  const isAboveFold = index < 4;
  const fallbackUrls = useMemo(
    () => [photo.url, photo.driveViewUrl],
    [photo.url, photo.driveViewUrl],
  );
  return (
    <div className="group relative isolate rounded border border-border/80 bg-card overflow-hidden transition-all duration-300 hover:border-accent/80 hover:shadow-xl break-inside-avoid mb-6">
      {/* Image Preview with Natural or Explicit Box Sizing */}
      <div
        onClick={onOpenLightbox}
        className={cn(
          "relative isolate overflow-hidden cursor-pointer w-full bg-muted/20",
          aspectRatio ? aspectRatio : isVideoMedia(photo) ? "aspect-[4/3]" : "",
        )}
      >
        {isVideoMedia(photo) ? (
          <DriveVideoThumbnail media={photo} />
        ) : (
          <DriveImage
            priority={isAboveFold}
            eager
            targetWidth={isCinematic ? 1200 : 800}
            sizes={
              isCinematic
                ? "(max-width: 768px) 94vw, 48vw"
                : "(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 24vw"
            }
            src={photo.thumbnailUrl || photo.url}
            driveId={photo.id}
            fallbackUrls={fallbackUrls}
            alt={photo.title}
            onStatusChange={onStatusChange}
            className={cn(
              "w-full transform-gpu transition-transform duration-700 ease-out group-hover:scale-105",
              aspectRatio ? "size-full object-cover" : "w-full h-auto block",
            )}
            wrapperClassName={cn("w-full", aspectRatio ? "size-full" : "")}
          />
        )}
        {/* Subtle dark gradient overlay - revealed on hover so full photo clarity is preserved */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-end pointer-events-none z-10">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <FavoriteButton
              photo={photo}
              variant="circle"
              className="size-7 sm:size-8"
              iconClassName="size-3.5"
            />
          </div>
        </div>

        {/* Center Hover Action */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <span className="rounded bg-black/75 backdrop-blur-md px-3.5 py-1.5 text-xs text-white flex items-center gap-1.5 border border-white/20 shadow-lg">
            <Eye className="size-3.5 text-accent" /> {isVideoMedia(photo) ? "Play Video" : "Inspect Photo"}
          </span>
        </div>

        {/* Bottom Details on Image - revealed smoothly on hover */}
        <div className="absolute bottom-3 left-3 right-3 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <p className="font-sans text-sm font-semibold leading-snug line-clamp-1">{photo.title}</p>
          <p className="text-[11px] text-white/75 mt-0.5">
            {photo.projectTitle} · {photo.location}
          </p>
        </div>
      </div>
    </div>
  );
}
