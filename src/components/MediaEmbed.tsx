import { youtubeId } from "@/lib/format";

export function MediaEmbed({
  url,
  caption,
  className = "",
  autoPlay = false,
}: {
  url: string;
  caption?: string;
  className?: string;
  autoPlay?: boolean;
}) {
  const yt = youtubeId(url);
  const localVideo = url.startsWith("/media/videos/");
  const poster = localVideo ? url.replace(/\.mp4$/, ".jpg") : undefined;

  return (
    <figure className={className}>
      <div
        className={`relative overflow-hidden rounded-2xl bg-navy ${
          localVideo ? "mx-auto aspect-[9/16] max-h-[36rem] w-full max-w-sm" : "aspect-video"
        }`}
      >
        {yt ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={caption || "Video"}
          />
        ) : (
          <video
            className={`absolute inset-0 h-full w-full ${localVideo ? "object-contain" : "object-cover"}`}
            src={url}
            poster={poster}
            controls
            playsInline
            preload="metadata"
            muted={autoPlay}
            autoPlay={autoPlay}
            loop={autoPlay}
          />
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
