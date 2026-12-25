export function Logo({
  className = "",
  markClassName = "h-9 w-9",
  wordmark = true,
  light = false,
}: {
  className?: string;
  markClassName?: string;
  wordmark?: boolean;
  light?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={light ? "/logo-mark-light.svg" : "/logo-mark.svg"}
        alt=""
        className={markClassName}
      />
      {wordmark ? (
        <span className={`text-xl font-black tracking-tight ${light ? "text-cream" : "text-ink"}`}>
          Nadon
        </span>
      ) : null}
    </span>
  );
}
