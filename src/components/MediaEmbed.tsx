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
  return (
    <figure className={className}>
      <div className="relative overflow-hidden rounded-2xl bg-navy aspect-video">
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
            className="absolute inset-0 h-full w-full object-cover"
            src={url}
            controls
            playsInline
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
