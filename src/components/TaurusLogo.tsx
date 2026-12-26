export function TaurusLogo({
  className = "",
  size = "md",
  theme = "light",
}: {
  className?: string;
  size?: "sm" | "md";
  theme?: "light" | "dark";
}) {
  const iconClass = size === "sm" ? "h-7 w-7" : "h-8 w-8 lg:h-9 lg:w-9";
  const textClass =
    size === "sm"
      ? "text-[14px] tracking-[0.14em]"
      : "text-[15px] tracking-[0.14em] lg:text-[18px]";
  const primaryText = theme === "dark" ? "text-[#FCFEFB]" : "text-[#0E1116]";
  const badgeFill = theme === "dark" ? "#25262B" : "#0E1116";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconClass} shrink-0`}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill={badgeFill} />
        <path
          d="M8.5 11.5C10.5 14.5 13 15.8 18 15.8C23 15.8 25.5 14.5 27.5 11.5"
          stroke="#DE000F"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M11.5 19.2L18 26.5L24.5 19.2"
          stroke="#FCFEFB"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="19.5" r="2" fill="#DE000F" />
      </svg>
      <span className={`inline-flex items-baseline gap-1 font-bold ${textClass}`}>
        <span className={primaryText}>TAURUS</span>
        <span className="font-semibold text-[#DE000F]">AUTO</span>
      </span>
    </span>
  );
}
