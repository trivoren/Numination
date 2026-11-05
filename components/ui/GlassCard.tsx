import type { ReactNode } from "react";

export function GlassCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`glass rounded-2xl p-6 transition-colors duration-300 hover:border-white/12 ${className}`}
    >
      {children}
    </div>
  );
}
