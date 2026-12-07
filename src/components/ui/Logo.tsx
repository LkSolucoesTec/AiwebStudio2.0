
type LogoProps = {
  compact?: boolean;
  muted?: boolean;
};

export function Logo({
  compact = false,
  muted = false,
}: LogoProps) {
  return (
    <div
      className="brand-lockup"
      aria-label="AIWebStudio, Creative Technology Studio"
    >
      <img
        src="/assets/brand/logo-aiwebstudio.png"
        alt=""
        className={`brand-logo-image ${
          muted ? "is-muted" : ""
        }`}
        width={58}
        height={58}
      />

      <div className="brand-copy">
        <strong>AIWebStudio</strong>

        {!compact && (
          <small>Creative Technology Studio</small>
        )}
      </div>
    </div>
  );
}
