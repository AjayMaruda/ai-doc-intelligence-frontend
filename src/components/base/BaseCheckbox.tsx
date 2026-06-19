import React from "react";
import { Checkbox, CheckboxProps } from "primereact/checkbox";

export interface BaseCheckboxProps extends Omit<CheckboxProps, "error"> {
  label?: string;
  error?: string;
  wrapperClassName?: string;
}

export const BaseCheckbox: React.FC<BaseCheckboxProps> = ({
  label,
  error,
  wrapperClassName = "",
  id,
  className = "",
  ...props
}) => {
  const hasError = !!error;

  return (
    <div className={`space-y-1 ${wrapperClassName}`}>
      <div className="flex items-center gap-2.5">
        <Checkbox
          id={id}
          className={`${className} ${
            hasError ? "p-invalid border-rose-500/50" : ""
          }`}
          {...props}
        />
        {label && (
          <label
            htmlFor={id}
            className="text-sm text-gray-300 select-none cursor-pointer hover:text-white transition-colors duration-150"
          >
            {label}
          </label>
        )}
      </div>

      {hasError && (
        <p className="text-xs text-rose-400 flex items-center gap-1.5 pl-1 animate-slide-in">
          <i className="pi pi-exclamation-circle text-[10px]" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
