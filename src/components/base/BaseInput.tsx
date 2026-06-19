import React, { forwardRef, useState } from "react";
import { InputText, InputTextProps } from "primereact/inputtext";

export interface BaseInputProps extends Omit<InputTextProps, "error"> {
  label?: string;
  error?: string;
  icon?: string;
  type?: string;
  toggleMask?: boolean;
  feedback?: boolean;
  wrapperClassName?: string;
  required?: boolean;
}

export const BaseInput = forwardRef<HTMLInputElement, BaseInputProps>(
  (
    {
      label,
      error,
      icon,
      type = "text",
      toggleMask = false,
      feedback = false,
      wrapperClassName = "",
      className = "",
      id,
      placeholder,
      required,
      ...props
    },
    ref,
  ) => {
    const isPassword = type === "password";
    const hasError = !!error;
    const [visible, setVisible] = useState(false);

    // Fallback default placeholder based on type and label if not explicitly provided
    const derivedPlaceholder =
      placeholder !== undefined
        ? placeholder
        : isPassword
          ? "••••••••"
          : type === "email"
            ? "name@example.com"
            : label
              ? `Enter your ${label.toLowerCase()}`
              : "";

    // Base input classes with modern styles, conditional paddings, and error borders
    const inputStyles = `w-full bg-[#121625]/40 border text-white rounded-lg py-3 text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all duration-200 placeholder-gray-600 ${
      icon ? "pl-10" : "pl-4"
    } ${isPassword ? "pr-10" : "pr-4"} ${
      hasError ? "border-rose-500/50" : "border-white/[0.08]"
    } ${className}`;

    return (
      <div className={`space-y-2 w-full ${wrapperClassName}`}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-semibold uppercase tracking-wider text-gray-400"
          >
            {label}
            {required && (
              <span className="text-rose-500 ml-1 font-bold" title="Required">
                *
              </span>
            )}
          </label>
        )}
        <div className="relative w-full">
          {icon && (
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-500 z-10">
              <i className={`${icon} text-sm`} />
            </span>
          )}

          <InputText
            id={id}
            ref={ref}
            type={isPassword ? (visible ? "text" : "password") : type}
            placeholder={derivedPlaceholder}
            className={inputStyles}
            required={required}
            {...props}
          />

          {isPassword && toggleMask && (
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-teal-400 transition-colors duration-150 cursor-pointer z-10"
              title={visible ? "Hide password" : "Show password"}
            >
              <i
                className={`pi ${visible ? "pi-eye-slash" : "pi-eye"} text-sm pt-[4px]`}
              />
            </button>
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
  },
);

BaseInput.displayName = "BaseInput";
