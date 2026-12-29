import React from "react";

export interface CockpitCardProps {
  children: React.ReactNode;
  accentGlow?: string | null;
  className?: string;
  paddingClass?: string;
  onClick?: () => void;
}

export const CockpitCard: React.FC<CockpitCardProps> = ({
  children,
  accentGlow,
  className = "",
  paddingClass = "p-3.5",
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`cockpit-card rounded-[18px] ${paddingClass} ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={
        accentGlow
          ? {
              borderColor: `${accentGlow}99`,
              boxShadow: `inset 0 1px 0 var(--rim-highlight), 0 0 18px ${accentGlow}22`,
            }
          : undefined
      }
    >
      {children}
    </div>
  );
};

export interface CockpitSectionTitleProps {
  title: string;
  icon: React.ReactNode;
  tint?: string;
  trailing?: React.ReactNode;
}

export const CockpitSectionTitle: React.FC<CockpitSectionTitleProps> = ({
  title,
  icon,
  tint = "var(--led-cyan)",
  trailing,
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2 min-w-0">
      <span
        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: `${tint}22`, color: tint }}
      >
        {icon}
      </span>
      <h3 className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>
        {title}
      </h3>
    </div>
    {trailing && <div className="shrink-0">{trailing}</div>}
  </div>
);

export const PulsingDot: React.FC<{
  color: string;
  animate?: boolean;
  size?: number;
}> = ({ color, animate = true, size = 7 }) => (
  <span
    className={`inline-block rounded-full shrink-0 ${animate ? "animate-mahz-pulse" : ""}`}
    style={{
      width: size,
      height: size,
      backgroundColor: color,
      boxShadow: animate ? `0 0 8px ${color}` : undefined,
    }}
  />
);
