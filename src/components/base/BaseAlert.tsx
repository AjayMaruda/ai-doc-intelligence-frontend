import React from "react";

export interface BaseAlertProps {
  type?: "info" | "success" | "warning" | "danger";
  title?: string;
  message: React.ReactNode;
  className?: string;
}

export const BaseAlert: React.FC<BaseAlertProps> = ({
  type = "info",
  title,
  message,
  className = "",
}) => {
  const styles = {
    info: {
      container: "bg-blue-500/10 border-blue-500/20 text-blue-400",
      icon: "pi pi-info-circle text-blue-400",
    },
    success: {
      container: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
      icon: "pi pi-check-circle text-emerald-400",
    },
    warning: {
      container: "bg-amber-500/10 border-amber-500/20 text-amber-400",
      icon: "pi pi-exclamation-triangle text-amber-400",
    },
    danger: {
      container: "bg-rose-500/10 border-rose-500/20 text-rose-400",
      icon: "pi pi-exclamation-triangle text-rose-400",
    },
  };

  return (
    <div
      className={`p-4 border rounded-lg text-sm flex items-start gap-2.5 animate-slide-in ${styles[type].container} ${className}`}
    >
      <i className={`${styles[type].icon} mt-0.5 text-base`} />
      <div className="flex-1">
        {title && <span className="font-semibold block mb-0.5">{title}</span>}
        <div className="text-xs opacity-90 leading-relaxed">{message}</div>
      </div>
    </div>
  );
};
