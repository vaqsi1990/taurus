"use client";

import { useRef } from "react";

export function SpotlightCard({
  children,
  className = "",
  accent = "crimson",
}: {
  children: React.ReactNode;
  className?: string;
  accent?: "crimson" | "cobalt" | "silver";
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  }

  const glowColor =
    accent === "cobalt"
      ? "rgba(5, 78, 155, 0.09)"
      : accent === "silver"
        ? "rgba(181, 181, 191, 0.16)"
        : "rgba(222, 0, 15, 0.08)";

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`group/spot relative overflow-hidden rounded-2xl border border-[#B5B5BF]/45 bg-white shadow-[0_10px_35px_-15px_rgba(14,17,22,0.09)] transition-all duration-300 hover:border-[#5F7187]/60 hover:shadow-[0_16px_45px_-18px_rgba(14,17,22,0.16)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${glowColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
