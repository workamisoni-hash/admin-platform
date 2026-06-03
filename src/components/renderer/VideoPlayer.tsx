"use client";

import { SectionContent } from "@/types/content";

interface VideoPlayerProps {
  content: SectionContent;
  className?: string;
  background?: boolean;
}

export default function VideoPlayer({ content, className = "", background = false }: VideoPlayerProps) {
  const { videoType, videoUrl, videoId, videoAutoplay, videoMuted, videoLoop, videoThumbnail } = content;

  if (!videoUrl && !videoId) return null;

  if (videoType === "youtube" || videoType === "vimeo") {
    // Build embed URL
    let embedUrl = "";
    if (videoType === "youtube") {
      const ytId = videoId || videoUrl?.match(/(?:v=|youtu\.be\/)([^&\s]+)/)?.[1];
      if (!ytId) return null;
      const params = new URLSearchParams({
        autoplay: videoAutoplay ? "1" : "0",
        mute: videoMuted !== false ? "1" : "0",
        loop: videoLoop ? "1" : "0",
        playlist: ytId,
        controls: background ? "0" : "1",
        showinfo: "0",
        rel: "0",
      });
      embedUrl = `https://www.youtube.com/embed/${ytId}?${params}`;
    } else {
      const vimeoId = videoId || videoUrl?.match(/vimeo\.com\/(\d+)/)?.[1];
      if (!vimeoId) return null;
      const params = new URLSearchParams({
        autoplay: videoAutoplay ? "1" : "0",
        muted: videoMuted !== false ? "1" : "0",
        loop: videoLoop ? "1" : "0",
        background: background ? "1" : "0",
      });
      embedUrl = `https://player.vimeo.com/video/${vimeoId}?${params}`;
    }

    if (background) {
      return (
        <div className={`video-bg-wrapper ${className}`}
          style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0 }}>
          <iframe
            src={embedUrl}
            style={{ position: "absolute", top: "50%", left: "50%", width: "100vw", height: "56.25vw",
              minHeight: "100%", minWidth: "177.77vh", transform: "translate(-50%, -50%)",
              border: "none", pointerEvents: "none" }}
            allow="autoplay; fullscreen"
            title="Background video"
          />
        </div>
      );
    }

    return (
      <div className={`ratio ratio-16x9 ${className}`}>
        <iframe src={embedUrl} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen title="Video" />
      </div>
    );
  }

  // Uploaded MP4
  if (background) {
    return (
      <video
        className={className}
        src={videoUrl}
        autoPlay={videoAutoplay !== false}
        muted={videoMuted !== false}
        loop={videoLoop !== false}
        playsInline
        poster={videoThumbnail ?? undefined}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 0 }}
      />
    );
  }

  return (
    <video
      className={`w-100 rounded ${className}`}
      src={videoUrl}
      controls
      autoPlay={videoAutoplay}
      muted={videoMuted !== false}
      loop={videoLoop}
      playsInline
      poster={videoThumbnail ?? undefined}
    />
  );
}
