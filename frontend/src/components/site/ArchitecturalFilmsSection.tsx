import { useState, useRef, useEffect, useCallback } from "react";
import { Film, ExternalLink, Pencil, Play } from "lucide-react";
import {
  ARCHITECTURAL_FILMS,
  resolveVideoStreamUrl,
  type DriveVideo,
} from "@/lib/google-drive-videos";
import { useSiteContact } from "@/hooks/useSiteContact";

interface ArchitecturalFilmsSectionProps {
  films?: DriveVideo[];
  isEditable?: boolean;
  onEditFilm?: (film: DriveVideo, index: number) => void;
  onEditHeader?: () => void;
}

function getCleanFilmTitle(title?: string): string {
  const raw = (title || "").trim();
  if (!raw || /^(VID|IMG|DSC|MOV|WA|PXL|SCREEN)[\s_-]*\d+/i.test(raw)) {
    return "Contemporary Living & Dining Walkthrough";
  }
  return raw;
}

function getOptimizedPosterUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.includes("lh3.googleusercontent.com/d/") && !url.includes("=")) {
    return `${url}=w600-rw`;
  }
  return url;
}

export function ArchitecturalFilmsSection({
  films: propFilms,
  isEditable = false,
  onEditFilm,
}: ArchitecturalFilmsSectionProps = {}) {
  const [currentVideoIndex] = useState(0);
  const { whatsappNumber } = useSiteContact();

  // Studio owner requested single reel showcase (reels 02 and 03 removed from display)
  const displayFilms = (propFilms && propFilms.length > 0 ? propFilms : ARCHITECTURAL_FILMS).slice(0, 1);
  const currentFilm: DriveVideo = displayFilms[0] || ARCHITECTURAL_FILMS[0]!;

  const resolvedInitialUrl = resolveVideoStreamUrl(currentFilm.driveFileId, currentFilm.streamUrl);
  const [activeStreamUrl, setActiveStreamUrl] = useState<string>(resolvedInitialUrl);
  const [hasStreamError, setHasStreamError] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [userInitiatedPlay, setUserInitiatedPlay] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playInFlightRef = useRef(false);

  const posterUrl = getOptimizedPosterUrl(currentFilm.posterUrl);

  // Sync active stream URL whenever film or file ID changes
  useEffect(() => {
    const nextUrl = resolveVideoStreamUrl(currentFilm.driveFileId, currentFilm.streamUrl);
    setActiveStreamUrl(nextUrl);
    setHasStreamError(false);
    setAutoplayBlocked(false);
  }, [currentFilm.streamUrl, currentFilm.driveFileId]);

  // Respect prefers-reduced-motion (never force autoplay when user prefers reduced motion)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(motionMq.matches);
    update();
    motionMq.addEventListener("change", update);
    return () => motionMq.removeEventListener("change", update);
  }, []);

  // Safe, deduplicated play helper: always sets muted before play() and catches NotAllowedError
  const attemptPlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video || playInFlightRef.current) return;
    if (typeof document !== "undefined" && document.hidden) return;

    playInFlightRef.current = true;
    try {
      // Strictly enforce muted + inline attributes BEFORE calling play()
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.controls = false;

      await video.play();
      setIsPlaying(true);
      setAutoplayBlocked(false);
    } catch (err: any) {
      if (err?.name === "NotAllowedError") {
        setAutoplayBlocked(true);
        setIsPlaying(false);
      }
      // Ignore AbortError caused by rapid scroll/pause transitions
    } finally {
      playInFlightRef.current = false;
    }
  }, []);

  // Observe when section approaches viewport (to defer video load) and when it is visible (to play/pause)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          if (!prefersReducedMotion) {
            setShouldLoadVideo(true);
          }
          preloadObserver.disconnect();
        }
      },
      { rootMargin: "250px 0px" },
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        setIsInViewport(visible);
        if (visible && !prefersReducedMotion) {
          setShouldLoadVideo(true);
        }
      },
      { threshold: 0.25 },
    );

    preloadObserver.observe(el);
    visibilityObserver.observe(el);
    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [prefersReducedMotion]);

  // Play when visible in viewport, pause when leaving viewport
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoadVideo) return;

    if (isInViewport && (!prefersReducedMotion || userInitiatedPlay)) {
      attemptPlay();
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [shouldLoadVideo, isInViewport, prefersReducedMotion, userInitiatedPlay, activeStreamUrl, attemptPlay]);

  // Pause when tab is hidden and resume when tab becomes visible again
  useEffect(() => {
    if (typeof document === "undefined") return;

    const handleVisibilityChange = () => {
      const video = videoRef.current;
      if (!video || !shouldLoadVideo) return;
      if (document.hidden) {
        video.pause();
        setIsPlaying(false);
      } else if (isInViewport && (!prefersReducedMotion || userInitiatedPlay)) {
        attemptPlay();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [shouldLoadVideo, isInViewport, prefersReducedMotion, userInitiatedPlay, attemptPlay]);

  const handleManualPlay = () => {
    setUserInitiatedPlay(true);
    setAutoplayBlocked(false);
    setShouldLoadVideo(true);
    // Defer play until <video> mounts if it wasn't mounted yet
    setTimeout(() => {
      attemptPlay();
    }, 50);
  };

  // Seamlessly loop the walkthrough reel when it ends
  const handleVideoEnded = () => {
    if (videoRef.current && isInViewport) {
      videoRef.current.currentTime = 0;
      attemptPlay();
    }
  };

  // Safe fallback if stream fails: first fallback to high-quality local MP4, then cropped clean iframe
  const handleVideoError = () => {
    if (activeStreamUrl !== "/videos/architectural-film-01.mp4") {
      setActiveStreamUrl("/videos/architectural-film-01.mp4");
      return;
    }
    setHasStreamError(true);
  };

  return (
    <section ref={sectionRef} className="border-t border-border bg-background text-foreground py-10 sm:py-14 relative overflow-hidden">
      <div className="mx-auto max-w-[1720px] px-5 sm:px-8 lg:px-12 xl:px-16 relative z-10">
        {/* Section Header */}
        <div className="mb-5 sm:mb-6">
          <div className="flex items-center gap-2 eyebrow">
            <Film className="size-3.5 text-accent" />
            <span>LIVE SITE DISPATCH</span>
          </div>
          <h2 className="mt-1 section-h2 font-medium text-foreground">
            Explore Our Spaces
          </h2>
        </div>

        {/* Structured Showcase Card */}
        <div className="rounded-2xl border border-border bg-surface-elevated p-5 sm:p-8 lg:p-10 shadow-xs">
          <div className="mx-auto max-w-5xl w-full flex flex-col md:flex-row items-center justify-center gap-8 lg:gap-12">
          {/* Left: Vertical Rectangular Cinema Frame (Clean cinematic loop, zero controls, default mute) */}
          <div className="w-full md:w-auto shrink-0 flex justify-center">
            <div
              data-protected-media="true"
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              className="relative w-full max-w-[280px] sm:w-[310px] md:w-[320px] lg:w-[350px] xl:w-[370px] aspect-[9/16] rounded-2xl overflow-hidden bg-black border-2 border-border/80 shadow-2xl ring-1 ring-black/5 select-none"
            >
              {/* Poster & Deferred HTML5 Video Stream - Zero upfront bytes on initial load */}
              {!shouldLoadVideo ? (
                <div className="relative size-full">
                  {posterUrl && (
                    <img
                      src={posterUrl}
                      alt={currentFilm.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="size-full object-cover select-none"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleManualPlay}
                    aria-label={`Play ${currentFilm.title}`}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/30 hover:bg-black/40 transition-colors cursor-pointer"
                  >
                    <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-stone-900 shadow-xl transition-transform hover:scale-105">
                      <Play className="size-6 fill-current ml-0.5" />
                    </span>
                    <span className="rounded bg-black/70 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-white">
                      Play Walkthrough
                    </span>
                  </button>
                </div>
              ) : !hasStreamError ? (
                <div className="relative size-full">
                  <video
                    ref={videoRef}
                    key={activeStreamUrl}
                    src={activeStreamUrl}
                    poster={posterUrl}
                    autoPlay={!prefersReducedMotion}
                    muted
                    loop
                    playsInline
                    preload="none"
                    controls={false}
                    disablePictureInPicture
                    controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                    onCanPlay={() => {
                      if (videoRef.current && videoRef.current.paused && isInViewport && (!prefersReducedMotion || userInitiatedPlay) && !autoplayBlocked) {
                        attemptPlay();
                      }
                    }}
                    onPlaying={() => {
                      setIsPlaying(true);
                      setAutoplayBlocked(false);
                    }}
                    onPause={() => setIsPlaying(false)}
                    onEnded={handleVideoEnded}
                    onError={handleVideoError}
                    className="size-full object-cover select-none pointer-events-none"
                  />

                  {/* Manual Play Fallback if browser blocks autoplay or reduced-motion is enabled */}
                  {!isPlaying && (autoplayBlocked || prefersReducedMotion) && (
                    <button
                      type="button"
                      onClick={handleManualPlay}
                      aria-label={`Play ${currentFilm.title}`}
                      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/30 hover:bg-black/40 transition-colors cursor-pointer"
                    >
                      <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-stone-900 shadow-xl transition-transform hover:scale-105">
                        <Play className="size-6 fill-current ml-0.5" />
                      </span>
                      <span className="rounded bg-black/70 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-white">
                        Play Walkthrough
                      </span>
                    </button>
                  )}
                </div>
              ) : (
                /* Cropped Google Drive Iframe Fallback: controls toolbar and top header cropped outside bounds */
                <div className="absolute inset-0 size-full overflow-hidden pointer-events-none select-none bg-black">
                  <iframe
                    key={currentFilm.driveEmbedUrl}
                    src={`${currentFilm.driveEmbedUrl}?autoplay=1&mute=1&controls=0`}
                    title={currentFilm.title}
                    allow="autoplay; fullscreen; encrypted-media"
                    tabIndex={-1}
                    className="absolute -top-[12%] -bottom-[18%] -left-[20%] -right-[20%] w-[140%] h-[130%] border-0 pointer-events-none select-none"
                  />
                </div>
              )}

              {/* Top Video Tag */}
              <div className="absolute top-4 left-4 z-20 pointer-events-none select-none">
                <span className="inline-flex items-center gap-1.5 rounded bg-black/75 backdrop-blur-md px-2.5 py-1 text-[10px] uppercase tracking-wider text-amber-300 border border-amber-400/30 font-mono">
                  <span className="size-1.5 rounded-full bg-amber-400" />
                  Live Walkthrough
                </span>
              </div>
            </div>
          </div>

          {/* Right: Architectural Narrative & Craft Specifications */}
          <div className="flex-1 min-w-0 flex flex-col justify-center space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 eyebrow">
                    ARCHITECTURAL FILM
                  </span>
                  <span className="text-text-secondary text-xs">·</span>
                  <span className="text-xs uppercase tracking-wider text-text-secondary font-architect font-semibold">
                    {currentFilm.category}
                  </span>
                </div>

                {isEditable && onEditFilm && (
                  <button
                    type="button"
                    onClick={() => onEditFilm(currentFilm, currentVideoIndex)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border border-accent/40 bg-accent/10 text-accent hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer font-medium"
                  >
                    <Pencil className="size-3" />
                    <span>Edit Reel</span>
                  </button>
                )}
              </div>

              <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium text-foreground leading-tight tracking-tight">
                {getCleanFilmTitle(currentFilm.title)}
              </h3>
              <p className="font-sans text-sm sm:text-base text-text-secondary leading-relaxed">
                {currentFilm.description}
              </p>
            </div>

            {/* Architectural Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <div className="p-4 rounded-xl border border-border bg-surface space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-accent-hover font-architect font-semibold">
                  Location & Context
                </span>
                <p className="font-sans font-semibold text-foreground text-sm">
                  {currentFilm.location || "Jetpur & Rajkot, Gujarat"}
                </p>
                <p className="text-xs text-text-secondary leading-snug">
                  Daylight orientation and spatial proportion.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-border bg-surface space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-accent-hover font-architect font-semibold">
                  Scope
                </span>
                <p className="font-sans font-semibold text-foreground text-sm">
                  {currentFilm.category}
                </p>
                <p className="text-xs text-text-secondary leading-snug">
                  Custom joinery, lighting, and turnkey execution.
                </p>
              </div>
            </div>

            {/* Quick Actions & Links */}
            <div className="pt-4 border-t border-divider flex flex-wrap items-center gap-3">
              <a
                href="https://www.instagram.com/right_angle_interior_design/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-4 py-2.5 text-xs uppercase tracking-[0.1em] text-foreground font-semibold hover:border-accent hover:text-accent transition-colors min-h-[40px]"
              >
                <span>Watch on Instagram</span>
                <ExternalLink className="size-3.5 text-accent" />
              </a>

              <a
                href={`https://wa.me/${whatsappNumber}?text=Hello%20Right%20Angle%20Design%20Studio%2C%20I%20am%20interested%20in%20discussing%20an%20interior%20architecture%20project.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2.5 text-xs uppercase tracking-[0.1em] text-primary-foreground font-semibold hover:bg-accent hover:text-accent-foreground transition-colors min-h-[40px]"
              >
                <span>Enquire on WhatsApp</span>
              </a>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
