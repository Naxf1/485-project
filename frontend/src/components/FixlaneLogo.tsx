export interface FixlaneLogoProps {
  size?: number;
  className?: string;
}

/** A short stretch of line: a station behind (filled) and the station a ticket is heading to (ring). */
export function FixlaneLogo({ size = 28, className }: FixlaneLogoProps): JSX.Element {
  return (
    <svg
      className={className ? `fixlane-logo ${className}` : 'fixlane-logo'}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      focusable="false"
    >
      <title>Fixlane</title>
      <path d="M7 23 L16 14 H25" fill="none" stroke="var(--logo-line)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="7" cy="23" r="4.5" fill="var(--logo-mark)" />
      <circle cx="25" cy="14" r="4.5" fill="var(--logo-bg)" stroke="var(--logo-mark)" strokeWidth="3" />
    </svg>
  );
}
