interface HamburgerButtonProps {
  isOpen: boolean;
  onToggle: () => void;
  className?: string;
  openLabel?: string;
  closeLabel?: string;
}

export function HamburgerButton({
  isOpen,
  onToggle,
  className = "",
  openLabel = "Open navigation menu",
  closeLabel = "Close navigation menu",
}: HamburgerButtonProps) {
  const barClass = "block h-1 w-6 rounded-full bg-foreground";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-label={isOpen ? closeLabel : openLabel}
      className={`group inline-flex h-10 w-10 items-center   justify-center rounded-lg  ${className}`}
    >
      <span
        className="relative flex flex-col gap-1 items-center justify-center"
        aria-hidden="true"
      >
        <span className={`${barClass}`} />
        <span className={`${barClass}`} />
        <span className={`${barClass}`} />
      </span>
    </button>
  );
}
