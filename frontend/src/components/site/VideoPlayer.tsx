import { useEffect, useState } from "react";
import { Play, Film } from "lucide-react";
import { resolveMediaVideoUrl } from "@/lib/google-drive-photos";
import { extractGoogleDriveId } from "@/lib/drive-image-loader";
import { cn } from "@/lib/utils";

interface VideoMediaRef {
  id?: string;
  driveFileId?: string;
  title?: string;
  url?: string;
  thumbnailUrl?: string;
  thumbnail_url?: string;
  driveViewUrl?: string;
  streamUrl?: string;
}

/**
 * Grid/card video preview that renders a clean, branded architectural default cover
 * for all video items without using unrelated room photos or blurry raw video frames.
 */
export function DriveVideoThumbnail({
  media,
  className,
  showPlayBadge = true,
}: {
  media: VideoMediaRef;
  className?: string;
  showPlayBadge?: boolean;
}) {
  return (
    <div
      data-protected-media="true"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className={cn(
        "relative w-full h-full overflow-hidden select-none bg-gradient-to-br from-[#292B28] via-[#222320] to-[#171816]",
        className,
      )}
    >
      {/* Subtle architectural drafting grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(180,119,77,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(180,119,77,0.45) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Warm radial glow behind center play button */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(180,119,77,0.22),transparent_65%)]"
      />

      {/* Architectural corner framing marks */}
      <div aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 size-4 border-t border-l border-[#B4774D]/55" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-3.5 right-3.5 size-4 border-b border-r border-[#B4774D]/55" />

      {/* Center Play Badge + Studio Architectural Label */}
      {showPlayBadge && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
          <span className="flex size-13 sm:size-14 items-center justify-center rounded-full bg-[#FBFAF7]/12 border border-[#E5C9A8]/45 text-[#FBFAF7] backdrop-blur-md shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:bg-accent group-hover:border-accent group-hover:text-accent-foreground">
            <Play className="size-5 fill-current ml-0.5" />
          </span>

          <div className="space-y-0.5">
            <span className="block font-architect text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E5C9A8]">
              Right Angle · Walkthrough
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Full lightbox/inspector HTML5 video player with Drive embed fallback and download protection.
 */
export function DriveVideoPlayer({
  media,
  className,
}: {
  media: VideoMediaRef;
  className?: string;
}) {
  const driveId =
    (media.driveFileId || extractGoogleDriveId(media.id) || extractGoogleDriveId(media.url) || "").trim();
  const streamUrl = resolveMediaVideoUrl(media);
  const poster =
    media.thumbnailUrl ||
    media.thumbnail_url ||
    (driveId ? `/api/media/drive-image/${driveId}?sz=w1200` : undefined);
  const embedUrl = driveId ? `https://drive.google.com/file/d/${driveId}/preview` : "";

  const [useEmbedFallback, setUseEmbedFallback] = useState(false);

  useEffect(() => {
    setUseEmbedFallback(false);
  }, [media.id, streamUrl]);

  if (useEmbedFallback && embedUrl) {
    return (
      <div
        data-protected-media="true"
        onContextMenu={(e) => e.preventDefault()}
        className="relative w-full h-full min-h-[260px] flex flex-col items-center justify-center bg-black rounded overflow-hidden select-none"
      >
        <iframe
          src={embedUrl}
          title={media.title || "Video Preview"}
          allow="autoplay; fullscreen"
          allowFullScreen
          className="w-full h-full min-h-[280px] lg:min-h-[460px] border-0"
        />
        {/* Block Drive top-right popout/download button in preview iframe */}
        <div
          aria-hidden="true"
          onContextMenu={(e) => e.preventDefault()}
          className="absolute top-0 right-0 w-16 h-14 z-20 bg-transparent"
        />
      </div>
    );
  }

  return (
    <div
      data-protected-media="true"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className="relative w-full h-full flex items-center justify-center bg-black select-none"
    >
      <video
        key={streamUrl}
        src={streamUrl}
        poster={poster}
        controls
        autoPlay
        playsInline
        preload="metadata"
        controlsList="nodownload noremoteplayback noplaybackrate"
        disablePictureInPicture
        disableRemotePlayback
        onContextMenu={(e) => e.preventDefault()}
        onError={() => {
          if (embedUrl) setUseEmbedFallback(true);
        }}
        className={cn("max-h-full max-w-full rounded shadow-2xl bg-black select-none", className)}
      />
      {!streamUrl && !embedUrl && (
        <div className="flex flex-col items-center gap-2 text-xs text-white/70 p-6">
          <Film className="size-8 opacity-60" />
          <span>Video stream unavailable.</span>
        </div>
      )}
    </div>
  );
}
