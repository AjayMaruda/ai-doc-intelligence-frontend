import React from "react";

export interface BaseCardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: string;
  variant?: "glass" | "solid";
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export const BaseCard: React.FC<BaseCardProps> = ({
  title,
  subtitle,
  icon,
  variant = "glass",
  className = "",
  headerClassName = "",
  bodyClassName = "",
  children,
}) => {
  const styles = {
    glass:
      "bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] shadow-2xl transition-all duration-300 hover:shadow-teal-500/5 hover:border-white/[0.12] animate-fade-in",
    solid:
      "bg-[#0d111e]/90 border border-white/[0.05] shadow-xl transition-all duration-300 hover:border-white/[0.08] animate-fade-in",
  };

  return (
    <div className={`w-full rounded-2xl p-8 ${styles[variant]} ${className}`}>
      {(title || subtitle || icon) && (
        <div className={`text-center mb-8 ${headerClassName}`}>
          {icon && (
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-600 text-white mb-4 shadow-lg shadow-teal-500/20">
              <i className={`${icon} text-xl`} />
            </div>
          )}
          {title && (
            <h2 className="text-2xl font-bold tracking-tight text-white mb-1">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-sm text-gray-400">
              {subtitle}
            </p>
          )}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
};
