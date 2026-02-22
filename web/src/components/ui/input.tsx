import * as React from "react"
import { cn } from "@/lib/utils"
import { useEffect } from "react";
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input"> & { 
  label?: string;
  placeholder?: string;
  maxLength?: number;
  minLength?: number;
  isCaseSensitive?: boolean;
  onError?: (message: string) => void;
}>(
  ({ className, type, label, placeholder, maxLength, minLength, isCaseSensitive, onError, ...props }, ref) => {
    const [focused, setFocused] = React.useState(false);
    const [filled, setFilled] = React.useState(!!props.value || false);
    const [error, setError] = React.useState<string | null>(null);

    useEffect(() => {
      setFilled(!!props.value);
    }, [props.value]);

    const handleFocus = () => setFocused(true);
    const handleBlur = () => {
      if (!filled) {
        setFocused(false);
      }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let value = e.target.value;
      if (isCaseSensitive) {
        value = value.replace(/[a-z]/g, (match) => match.toUpperCase());
        setError(null);
      } else {
        setError(null);
      }

      setFilled(value !== "");
      e.target.value = value;
    };

    return (
      <div className="relative w-full">
        {label && filled && (
          <label
            className={cn(
              "absolute transition-all text-sm text-[#BABABA] duration-200 pl-1",
              (focused || filled) ? "top-0 scale-75" : "top-1/2 -translate-y-1/2"
            )}
          >
            {label}
          </label>
        )}
        <input
          maxLength={maxLength}
          minLength={minLength}
          type={type}
          className={cn(
            `flex h-14 w-full rounded-md border border-input bg-olms-primary-white px-3 py-1 text-base shadow-sm transition-colors placeholder:text-[#BABABA] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-100 md:text-sm ${
              focused || filled ? "border-[#4BBA5C]" : "border-[#B4B4B4]"
            }`,
            className
          )}
          ref={ref}
          placeholder={placeholder}
          onFocusCapture={handleFocus}
          onBlurCapture={handleBlur}
          onInput={handleChange}
          {...props}
        />
        {error && (
          <div className="text-sm text-red-600 mt-2">
            {error}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
