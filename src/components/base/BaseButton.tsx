import React from "react";
import { Button, ButtonProps } from "primereact/button";

export interface BaseButtonProps extends ButtonProps {
  variant?: "primary" | "secondary" | "outline" | "danger";
}

export const BaseButton: React.FC<BaseButtonProps> = ({
  variant = "primary",
  className = "",
  loading = false,
  disabled = false,
  label,
  children,
  ...props
}) => {
  // Map variant types to premium layout styles and interactive states
  const variantStyles = {
    primary:
      "bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 hover:from-teal-600 hover:via-emerald-600 hover:to-cyan-600 text-white shadow-lg shadow-teal-500/20 hover:shadow-teal-500/35 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.985] border-none font-semibold tracking-wide",
    secondary:
      "bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/25 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.985] font-medium",
    outline:
      "bg-transparent hover:bg-teal-500/5 text-teal-400 hover:text-teal-300 border border-teal-500/30 hover:border-teal-500/50 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.985] font-medium",
    danger:
      "bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white shadow-lg shadow-rose-500/10 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.985] border-none font-semibold",
  };

  const baseStyles =
    "relative overflow-hidden w-full py-3.5 rounded-lg transition-all duration-300 flex justify-center items-center text-sm cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 disabled:translate-y-0 disabled:shadow-none group";

  return (
    <Button
      loading={loading}
      disabled={disabled || loading}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {/* Dynamic shimmer glow sweep for primary button hover state */}
      {variant === "primary" && !disabled && !loading && (
        <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none" />
      )}
      <span className="relative z-10 flex items-center justify-center gap-2 font-medium">
        {children || label}
      </span>
    </Button>
  );
};
